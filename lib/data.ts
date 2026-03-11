// Gares principales et secondaires
export const GARES_PRINCIPALES = [
  { id: "owendo", nom: "Owendo Virié", type: "Point de départ" },
  { id: "ndjole", nom: "Ndjolé", type: "Gare principale" },
  { id: "lope", nom: "La Lopé", type: "Gare principale" },
  { id: "booue", nom: "Booué", type: "Gare principale" },
  { id: "lastourville", nom: "Lastourville", type: "Gare principale" },
  { id: "moanda", nom: "Moanda", type: "Gare marchandises" },
  { id: "franceville", nom: "Franceville", type: "Point d'arrivée" },
] as const;

export const GARES_SECONDAIRES = [
  "Ntoum", "Andem", "M'Bel", "Oyan", "Abanga", "Alembé", 
  "Otoumbi", "Bissouma", "Ayem", "Offoué", "Mouyabi", 
  "Milolé", "Doumé", "Lifouta", "Mboungou-Mbadouma"
] as const;

// Tarification entre gares principales (en FCFA)
export const TARIFS: Record<string, Record<string, number>> = {
  owendo: { ndjole: 100, lope: 250, booue: 400, lastourville: 550, moanda: 700, franceville: 900 },
  ndjole: { owendo: 100, lope: 150, booue: 300, lastourville: 450, moanda: 600, franceville: 800 },
  lope: { owendo: 250, ndjole: 150, booue: 150, lastourville: 300, moanda: 450, franceville: 650 },
  booue: { owendo: 400, ndjole: 300, lope: 150, lastourville: 150, moanda: 300, franceville: 500 },
  lastourville: { owendo: 550, ndjole: 450, lope: 300, booue: 150, moanda: 150, franceville: 350 },
  moanda: { owendo: 700, ndjole: 600, lope: 450, booue: 300, lastourville: 150, franceville: 200 },
  franceville: { owendo: 900, ndjole: 800, lope: 650, booue: 500, lastourville: 350, moanda: 200 },
};

// Types de trains
export const TYPES_TRAIN = [
  { id: "omnibus", nom: "Omnibus", description: "S'arrête à toutes les gares" },
  { id: "express", nom: "Express", description: "S'arrête uniquement aux gares principales" },
] as const;

// Classes de voiture
export const CLASSES_VOITURE = [
  { id: "vip", nom: "VIP", multiplicateur: 2.5 },
  { id: "premiere", nom: "1ère Classe", multiplicateur: 1.5 },
  { id: "seconde", nom: "2ème Classe", multiplicateur: 1 },
] as const;

// Catégories de voyageurs
export const CATEGORIES_VOYAGEUR = [
  { id: "standard", nom: "Standard", reduction: 0, description: "Tarif plein" },
  { id: "enfant", nom: "Enfant", reduction: 50, description: "Moins de 16 ans" },
  { id: "etudiant", nom: "Étudiant", reduction: 30, description: "17-23 ans" },
  { id: "senior", nom: "Sénior", reduction: 20, description: "Plus de 50 ans" },
] as const;

// Types de voyage
export const TYPES_VOYAGE = [
  { id: "aller-simple", nom: "Aller Simple", multiplicateur: 1 },
  { id: "aller-retour", nom: "Aller-Retour", multiplicateur: 1.8 },
] as const;

// Génération de numéro de billet
export function genererNumeroBillet(): string {
  const prefix = "G";
  const timestamp = Date.now().toString().slice(-10);
  return `${prefix}${timestamp}`;
}

// Calcul du prix
export function calculerPrix(
  gareDepart: string,
  gareArrivee: string,
  classeVoiture: string,
  categorieVoyageur: string,
  typeVoyage: string
): { prixBase: number; prixHT: number; tva: number; css: number; prixTTC: number } {
  const tarifBase = TARIFS[gareDepart]?.[gareArrivee] || 0;
  
  const classe = CLASSES_VOITURE.find(c => c.id === classeVoiture);
  const categorie = CATEGORIES_VOYAGEUR.find(c => c.id === categorieVoyageur);
  const voyage = TYPES_VOYAGE.find(v => v.id === typeVoyage);
  
  const multiplicateurClasse = classe?.multiplicateur || 1;
  const reduction = categorie?.reduction || 0;
  const multiplicateurVoyage = voyage?.multiplicateur || 1;
  
  const prixAvantReduction = tarifBase * multiplicateurClasse * multiplicateurVoyage;
  const prixHT = prixAvantReduction * (1 - reduction / 100);
  const tva = prixHT * 0.18;
  const css = 200;
  const prixTTC = prixHT + tva + css;
  
  return {
    prixBase: tarifBase,
    prixHT: Math.round(prixHT),
    tva: Math.round(tva),
    css,
    prixTTC: Math.round(prixTTC),
  };
}

// Type pour un billet
export interface Billet {
  id: string;
  numeroBillet: string;
  nomVoyageur: string;
  telephone: string;
  email?: string;
  gareDepart: string;
  gareArrivee: string;
  dateVoyage: string;
  heureDepart: string;
  typeTrain: string;
  classeVoiture: string;
  categorieVoyageur: string;
  typeVoyage: string;
  voiture: number;
  place: number;
  prixHT: number;
  tva: number;
  css: number;
  prixTTC: number;
  dateEmission: string;
  dateValidite: string;
  statut: "valide" | "utilise" | "annule";
  qrCode: string;
}

// Données fictives pour les statistiques
export const STATS_MENSUELLES = [
  { mois: "Janvier", voyageurs: 5200, revenus: 2300000 },
  { mois: "Février", voyageurs: 4800, revenus: 2100000 },
  { mois: "Mars", voyageurs: 6000, revenus: 2700000 },
  { mois: "Avril", voyageurs: 5500, revenus: 2450000 },
  { mois: "Mai", voyageurs: 5800, revenus: 2600000 },
  { mois: "Juin", voyageurs: 6200, revenus: 2800000 },
];

export const STATS_PAR_GARE = [
  { gare: "Owendo Virié", voyageurs: 12500, revenus: 5600000 },
  { gare: "Ndjolé", voyageurs: 8200, revenus: 3200000 },
  { gare: "La Lopé", voyageurs: 6800, revenus: 2900000 },
  { gare: "Booué", voyageurs: 5400, revenus: 2100000 },
  { gare: "Lastourville", voyageurs: 4200, revenus: 1800000 },
  { gare: "Franceville", voyageurs: 9800, revenus: 4400000 },
];

export const STATS_PAR_CLASSE = [
  { classe: "VIP", voyageurs: 2800, revenus: 4200000 },
  { classe: "1ère Classe", voyageurs: 8500, revenus: 5100000 },
  { classe: "2ème Classe", voyageurs: 18200, revenus: 4700000 },
];
