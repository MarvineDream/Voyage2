"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Billet } from "./data";

interface BilletStore {
  billets: Billet[];
  addBillet: (billet: Billet) => void;
  updateBillet: (id: string, updates: Partial<Billet>) => void;
  annulerBillet: (id: string) => { remboursement: number };
  getBilletById: (id: string) => Billet | undefined;
  getBilletByQR: (qrCode: string) => Billet | undefined;
  utiliserBillet: (id: string) => void;
}

export const useBilletStore = create<BilletStore>()(
  persist(
    (set, get) => ({
      billets: [],
      
      addBillet: (billet) => {
        set((state) => ({
          billets: [...state.billets, billet],
        }));
      },
      
      updateBillet: (id, updates) => {
        set((state) => ({
          billets: state.billets.map((b) =>
            b.id === id ? { ...b, ...updates } : b
          ),
        }));
      },
      
      annulerBillet: (id) => {
        const billet = get().billets.find((b) => b.id === id);
        if (!billet || billet.statut !== "valide") {
          return { remboursement: 0 };
        }
        
        const penalite = billet.prixTTC * 0.15;
        const remboursement = Math.round(billet.prixTTC - penalite);
        
        set((state) => ({
          billets: state.billets.map((b) =>
            b.id === id ? { ...b, statut: "annule" } : b
          ),
        }));
        
        return { remboursement };
      },
      
      getBilletById: (id) => {
        return get().billets.find((b) => b.id === id);
      },
      
      getBilletByQR: (qrCode) => {
        return get().billets.find((b) => b.qrCode === qrCode);
      },
      
      utiliserBillet: (id) => {
        set((state) => ({
          billets: state.billets.map((b) =>
            b.id === id && b.statut === "valide" ? { ...b, statut: "utilise" } : b
          ),
        }));
      },
    }),
    {
      name: "setrag-billets",
    }
  )
);
