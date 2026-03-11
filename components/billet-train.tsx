"use client";

import { QRCodeSVG } from "qrcode.react";
import { Train, Calendar, MapPin, User, CreditCard } from "lucide-react";
import type { Billet } from "@/lib/data";
import { GARES_PRINCIPALES, CLASSES_VOITURE, TYPES_TRAIN, CATEGORIES_VOYAGEUR } from "@/lib/data";
import { cn } from "@/lib/utils";

interface BilletTrainProps {
  billet: Billet;
  compact?: boolean;
}

export function BilletTrain({ billet, compact = false }: BilletTrainProps) {
  const gareDepart = GARES_PRINCIPALES.find(g => g.id === billet.gareDepart);
  const gareArrivee = GARES_PRINCIPALES.find(g => g.id === billet.gareArrivee);
  const classe = CLASSES_VOITURE.find(c => c.id === billet.classeVoiture);
  const typeTrain = TYPES_TRAIN.find(t => t.id === billet.typeTrain);
  const categorie = CATEGORIES_VOYAGEUR.find(c => c.id === billet.categorieVoyageur);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("fr-FR").format(price);
  };

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-lg border-2 border-primary/20 bg-card shadow-lg",
        billet.statut === "annule" && "opacity-60",
        billet.statut === "utilise" && "border-green-500/50"
      )}
    >
      {/* Header with Logo */}
      <div className="flex items-center justify-between border-b border-border bg-gradient-to-r from-primary/10 to-secondary/20 px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary">
            <Train className="h-7 w-7 text-primary-foreground" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-primary">SETRAG</h3>
            <p className="text-xs text-muted-foreground">Transgabonais</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs text-muted-foreground">N° {billet.numeroBillet}</p>
          <p className="text-xs font-medium text-secondary-foreground">
            {typeTrain?.nom.toUpperCase()}
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4">
        {/* Left: Route Info */}
        <div className="md:col-span-2 space-y-4">
          {/* Departure and Arrival */}
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <p className="text-xs uppercase text-muted-foreground">Départ</p>
              <p className="text-lg font-bold text-foreground">{gareDepart?.nom}</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="h-px w-16 bg-primary" />
              <Train className="my-1 h-5 w-5 text-primary" />
              <div className="h-px w-16 bg-primary" />
            </div>
            <div className="flex-1 text-right">
              <p className="text-xs uppercase text-muted-foreground">Arrivée</p>
              <p className="text-lg font-bold text-foreground">{gareArrivee?.nom}</p>
            </div>
          </div>

          {/* Date and Time */}
          <div className="grid grid-cols-3 gap-4 rounded-lg bg-muted/50 p-3">
            <div>
              <p className="text-xs text-muted-foreground">Date Émission</p>
              <p className="text-sm font-medium">{billet.dateEmission}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Validité</p>
              <p className="text-sm font-medium">{billet.dateValidite}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Départ</p>
              <p className="text-sm font-medium">{billet.dateVoyage} à {billet.heureDepart}</p>
            </div>
          </div>

          {/* Passenger Info */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 border-t border-border pt-3">
            <div>
              <p className="text-xs text-muted-foreground">Voyageur</p>
              <p className="text-sm font-medium">{billet.nomVoyageur}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Catégorie</p>
              <p className="text-sm font-medium">{categorie?.nom}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Classe</p>
              <p className="text-sm font-medium">{classe?.nom}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Place</p>
              <p className="text-sm font-medium">Voiture {billet.voiture} - Place {billet.place}</p>
            </div>
          </div>

          {/* Price Breakdown */}
          {!compact && (
            <div className="grid grid-cols-4 gap-2 border-t border-border pt-3 text-center">
              <div className="rounded bg-muted/50 p-2">
                <p className="text-xs text-muted-foreground">Montant H.T.</p>
                <p className="text-sm font-bold">{formatPrice(billet.prixHT)} FCFA</p>
              </div>
              <div className="rounded bg-muted/50 p-2">
                <p className="text-xs text-muted-foreground">TVA</p>
                <p className="text-sm font-bold">{formatPrice(billet.tva)} FCFA</p>
              </div>
              <div className="rounded bg-muted/50 p-2">
                <p className="text-xs text-muted-foreground">CSS</p>
                <p className="text-sm font-bold">{formatPrice(billet.css)} FCFA</p>
              </div>
              <div className="rounded bg-secondary p-2">
                <p className="text-xs text-secondary-foreground/70">Montant TTC</p>
                <p className="text-sm font-bold text-secondary-foreground">{formatPrice(billet.prixTTC)} FCFA</p>
              </div>
            </div>
          )}
        </div>

        {/* Right: QR Code */}
        <div className="flex flex-col items-center justify-center border-l border-dashed border-border pl-4">
          <div className="rounded-lg bg-card p-3 shadow-sm">
            <QRCodeSVG
              value={billet.qrCode}
              size={compact ? 100 : 140}
              level="H"
              includeMargin
            />
          </div>
          <p className="mt-2 text-xs text-muted-foreground text-center">
            Scannez pour valider
          </p>
          <div
            className={cn(
              "mt-2 rounded-full px-3 py-1 text-xs font-semibold",
              billet.statut === "valide" && "bg-green-100 text-green-700",
              billet.statut === "utilise" && "bg-blue-100 text-blue-700",
              billet.statut === "annule" && "bg-red-100 text-red-700"
            )}
          >
            {billet.statut === "valide" && "VALIDE"}
            {billet.statut === "utilise" && "UTILISÉ"}
            {billet.statut === "annule" && "ANNULÉ"}
          </div>
        </div>
      </div>

      {/* Status Overlay for cancelled tickets */}
      {billet.statut === "annule" && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/50">
          <span className="rotate-[-15deg] text-6xl font-black text-red-500/30">
            ANNULÉ
          </span>
        </div>
      )}
    </div>
  );
}
