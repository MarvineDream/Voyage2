"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Train, MapPin, Calendar, User, CreditCard, Check, ArrowRight, Phone, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Header } from "@/components/header";
import { 
  GARES_PRINCIPALES, 
  TYPES_TRAIN, 
  CLASSES_VOITURE, 
  CATEGORIES_VOYAGEUR, 
  TYPES_VOYAGE,
  calculerPrix,
  genererNumeroBillet,
  type Billet
} from "@/lib/data";
import { useBilletStore } from "@/lib/store";
import { cn } from "@/lib/utils";

type Step = 1 | 2 | 3 | 4;

const steps = [
  { id: 1, name: "Trajet", icon: MapPin },
  { id: 2, name: "Options", icon: Train },
  { id: 3, name: "Voyageur", icon: User },
  { id: 4, name: "Paiement", icon: CreditCard },
];

export default function ReservationPage() {
  const router = useRouter();
  const addBillet = useBilletStore((state) => state.addBillet);
  
  const [currentStep, setCurrentStep] = useState<Step>(1);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Form state
  const [gareDepart, setGareDepart] = useState("");
  const [gareArrivee, setGareArrivee] = useState("");
  const [dateVoyage, setDateVoyage] = useState("");
  const [typeVoyage, setTypeVoyage] = useState("aller-simple");
  const [typeTrain, setTypeTrain] = useState("express");
  const [classeVoiture, setClasseVoiture] = useState("seconde");
  const [categorieVoyageur, setCategorieVoyageur] = useState("standard");
  const [nomVoyageur, setNomVoyageur] = useState("");
  const [telephone, setTelephone] = useState("");
  const [email, setEmail] = useState("");
  const [airtelNumber, setAirtelNumber] = useState("");

  // Calculate price
  const prix = useMemo(() => {
    if (gareDepart && gareArrivee && gareDepart !== gareArrivee) {
      return calculerPrix(gareDepart, gareArrivee, classeVoiture, categorieVoyageur, typeVoyage);
    }
    return null;
  }, [gareDepart, gareArrivee, classeVoiture, categorieVoyageur, typeVoyage]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("fr-FR").format(price);
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return gareDepart && gareArrivee && gareDepart !== gareArrivee && dateVoyage;
      case 2:
        return typeTrain && classeVoiture && categorieVoyageur;
      case 3:
        return nomVoyageur && telephone;
      case 4:
        return airtelNumber && airtelNumber.length >= 8;
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (currentStep < 4) {
      setCurrentStep((prev) => (prev + 1) as Step);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => (prev - 1) as Step);
    }
  };

  const handlePayment = async () => {
    if (!prix) return;
    
    setIsProcessing(true);
    
    // Simulate payment processing
    await new Promise((resolve) => setTimeout(resolve, 2000));
    
    const now = new Date();
    const dateEmission = now.toLocaleDateString("fr-FR");
    const voyageDate = new Date(dateVoyage);
    const dateValidite = voyageDate.toLocaleDateString("fr-FR");
    
    const numeroBillet = genererNumeroBillet();
    const qrCode = `SETRAG-${numeroBillet}-${Date.now()}`;
    
    const nouveauBillet: Billet = {
      id: crypto.randomUUID(),
      numeroBillet,
      nomVoyageur,
      telephone,
      email,
      gareDepart,
      gareArrivee,
      dateVoyage: voyageDate.toLocaleDateString("fr-FR"),
      heureDepart: "08:00",
      typeTrain,
      classeVoiture,
      categorieVoyageur,
      typeVoyage,
      voiture: Math.floor(Math.random() * 5) + 1,
      place: Math.floor(Math.random() * 50) + 1,
      prixHT: prix.prixHT,
      tva: prix.tva,
      css: prix.css,
      prixTTC: prix.prixTTC,
      dateEmission,
      dateValidite,
      statut: "valide",
      qrCode,
    };
    
    addBillet(nouveauBillet);
    setIsProcessing(false);
    router.push(`/mes-billets?nouveau=${nouveauBillet.id}`);
  };

  const availableGaresArrivee = GARES_PRINCIPALES.filter(g => g.id !== gareDepart);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Title */}
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
              Réserver un billet
            </h1>
            <p className="text-muted-foreground">
              Complétez les étapes ci-dessous pour réserver votre voyage
            </p>
          </div>

          {/* Progress Steps */}
          <div className="flex items-center justify-center mb-8">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-full",
                    currentStep >= step.id
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  <step.icon className="h-4 w-4" />
                  <span className="hidden sm:inline text-sm font-medium">{step.name}</span>
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={cn(
                      "w-8 md:w-16 h-0.5 mx-2",
                      currentStep > step.id ? "bg-primary" : "bg-muted"
                    )}
                  />
                )}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Form */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    {currentStep === 1 && <><MapPin className="h-5 w-5" /> Choisir votre trajet</>}
                    {currentStep === 2 && <><Train className="h-5 w-5" /> Options de voyage</>}
                    {currentStep === 3 && <><User className="h-5 w-5" /> Informations voyageur</>}
                    {currentStep === 4 && <><CreditCard className="h-5 w-5" /> Paiement Airtel Money</>}
                  </CardTitle>
                  <CardDescription>
                    {currentStep === 1 && "Sélectionnez vos gares et la date de voyage"}
                    {currentStep === 2 && "Choisissez votre type de train et classe"}
                    {currentStep === 3 && "Renseignez vos informations personnelles"}
                    {currentStep === 4 && "Finalisez votre paiement via Airtel Money"}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Step 1: Trajet */}
                  {currentStep === 1 && (
                    <>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="depart">Gare de départ</Label>
                          <Select value={gareDepart} onValueChange={setGareDepart}>
                            <SelectTrigger id="depart">
                              <SelectValue placeholder="Sélectionner une gare" />
                            </SelectTrigger>
                            <SelectContent>
                              {GARES_PRINCIPALES.map((gare) => (
                                <SelectItem key={gare.id} value={gare.id}>
                                  {gare.nom}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="arrivee">Gare d'arrivée</Label>
                          <Select value={gareArrivee} onValueChange={setGareArrivee}>
                            <SelectTrigger id="arrivee">
                              <SelectValue placeholder="Sélectionner une gare" />
                            </SelectTrigger>
                            <SelectContent>
                              {availableGaresArrivee.map((gare) => (
                                <SelectItem key={gare.id} value={gare.id}>
                                  {gare.nom}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="date">Date de voyage</Label>
                        <Input
                          id="date"
                          type="date"
                          value={dateVoyage}
                          onChange={(e) => setDateVoyage(e.target.value)}
                          min={new Date().toISOString().split("T")[0]}
                        />
                      </div>

                      <div className="space-y-3">
                        <Label>Type de voyage</Label>
                        <RadioGroup value={typeVoyage} onValueChange={setTypeVoyage} className="grid grid-cols-2 gap-4">
                          {TYPES_VOYAGE.map((type) => (
                            <div key={type.id}>
                              <RadioGroupItem
                                value={type.id}
                                id={type.id}
                                className="peer sr-only"
                              />
                              <Label
                                htmlFor={type.id}
                                className="flex flex-col items-center justify-between rounded-lg border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                              >
                                <span className="font-semibold">{type.nom}</span>
                                {type.id === "aller-retour" && (
                                  <span className="text-xs text-muted-foreground">-10% sur le retour</span>
                                )}
                              </Label>
                            </div>
                          ))}
                        </RadioGroup>
                      </div>
                    </>
                  )}

                  {/* Step 2: Options */}
                  {currentStep === 2 && (
                    <>
                      <div className="space-y-3">
                        <Label>Type de train</Label>
                        <RadioGroup value={typeTrain} onValueChange={setTypeTrain} className="grid grid-cols-2 gap-4">
                          {TYPES_TRAIN.map((type) => (
                            <div key={type.id}>
                              <RadioGroupItem
                                value={type.id}
                                id={type.id}
                                className="peer sr-only"
                              />
                              <Label
                                htmlFor={type.id}
                                className="flex flex-col items-center justify-between rounded-lg border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                              >
                                <Train className="mb-2 h-6 w-6" />
                                <span className="font-semibold">{type.nom}</span>
                                <span className="text-xs text-muted-foreground text-center">{type.description}</span>
                              </Label>
                            </div>
                          ))}
                        </RadioGroup>
                      </div>

                      <div className="space-y-3">
                        <Label>Classe de voiture</Label>
                        <RadioGroup value={classeVoiture} onValueChange={setClasseVoiture} className="grid grid-cols-3 gap-4">
                          {CLASSES_VOITURE.map((classe) => (
                            <div key={classe.id}>
                              <RadioGroupItem
                                value={classe.id}
                                id={classe.id}
                                className="peer sr-only"
                              />
                              <Label
                                htmlFor={classe.id}
                                className={cn(
                                  "flex flex-col items-center justify-between rounded-lg border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer",
                                  classe.id === "vip" && "border-secondary"
                                )}
                              >
                                <span className="font-semibold">{classe.nom}</span>
                                <span className="text-xs text-muted-foreground">
                                  x{classe.multiplicateur}
                                </span>
                              </Label>
                            </div>
                          ))}
                        </RadioGroup>
                      </div>

                      <div className="space-y-3">
                        <Label>Catégorie de voyageur</Label>
                        <RadioGroup value={categorieVoyageur} onValueChange={setCategorieVoyageur} className="grid grid-cols-2 gap-4">
                          {CATEGORIES_VOYAGEUR.map((cat) => (
                            <div key={cat.id}>
                              <RadioGroupItem
                                value={cat.id}
                                id={cat.id}
                                className="peer sr-only"
                              />
                              <Label
                                htmlFor={cat.id}
                                className="flex flex-col items-center justify-between rounded-lg border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                              >
                                <span className="font-semibold">{cat.nom}</span>
                                <span className="text-xs text-muted-foreground">{cat.description}</span>
                                {cat.reduction > 0 && (
                                  <span className="text-xs text-green-600 font-medium">-{cat.reduction}%</span>
                                )}
                              </Label>
                            </div>
                          ))}
                        </RadioGroup>
                      </div>
                    </>
                  )}

                  {/* Step 3: Voyageur */}
                  {currentStep === 3 && (
                    <>
                      <div className="space-y-2">
                        <Label htmlFor="nom">Nom complet</Label>
                        <Input
                          id="nom"
                          placeholder="Entrez votre nom complet"
                          value={nomVoyageur}
                          onChange={(e) => setNomVoyageur(e.target.value)}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="tel">Numéro de téléphone</Label>
                        <div className="flex gap-2">
                          <div className="flex items-center px-3 bg-muted rounded-md border border-input">
                            <Phone className="h-4 w-4 text-muted-foreground" />
                            <span className="ml-2 text-sm">+241</span>
                          </div>
                          <Input
                            id="tel"
                            placeholder="XX XX XX XX"
                            value={telephone}
                            onChange={(e) => setTelephone(e.target.value)}
                            className="flex-1"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="email">Email (optionnel)</Label>
                        <div className="flex gap-2">
                          <div className="flex items-center px-3 bg-muted rounded-md border border-input">
                            <Mail className="h-4 w-4 text-muted-foreground" />
                          </div>
                          <Input
                            id="email"
                            type="email"
                            placeholder="votre@email.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="flex-1"
                          />
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Votre billet sera envoyé à cette adresse
                        </p>
                      </div>
                    </>
                  )}

                  {/* Step 4: Paiement */}
                  {currentStep === 4 && (
                    <>
                      <div className="rounded-lg bg-[#ff0000]/10 border border-[#ff0000]/30 p-4 mb-4">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-12 rounded-lg bg-[#ff0000] flex items-center justify-center">
                            <span className="text-white font-bold text-sm">AM</span>
                          </div>
                          <div>
                            <h4 className="font-semibold text-foreground">Airtel Money</h4>
                            <p className="text-sm text-muted-foreground">Paiement mobile sécurisé</p>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="airtel">Numéro Airtel Money</Label>
                        <div className="flex gap-2">
                          <div className="flex items-center px-3 bg-muted rounded-md border border-input">
                            <span className="text-sm font-medium">+241</span>
                          </div>
                          <Input
                            id="airtel"
                            placeholder="XX XX XX XX"
                            value={airtelNumber}
                            onChange={(e) => setAirtelNumber(e.target.value)}
                            className="flex-1"
                          />
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Un code PIN vous sera demandé pour confirmer le paiement
                        </p>
                      </div>

                      <div className="rounded-lg bg-muted p-4 space-y-2">
                        <h4 className="font-semibold">Instructions de paiement :</h4>
                        <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
                          <li>Entrez votre numéro Airtel Money</li>
                          <li>Cliquez sur "Payer"</li>
                          <li>Validez avec votre code PIN sur votre téléphone</li>
                          <li>Recevez votre billet instantanément</li>
                        </ol>
                      </div>
                    </>
                  )}

                  {/* Navigation Buttons */}
                  <div className="flex justify-between pt-4">
                    <Button
                      variant="outline"
                      onClick={handleBack}
                      disabled={currentStep === 1}
                    >
                      Retour
                    </Button>
                    {currentStep < 4 ? (
                      <Button
                        onClick={handleNext}
                        disabled={!canProceed()}
                        className="gap-2"
                      >
                        Continuer
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    ) : (
                      <Button
                        onClick={handlePayment}
                        disabled={!canProceed() || isProcessing}
                        className="gap-2 bg-[#ff0000] hover:bg-[#cc0000] text-white"
                      >
                        {isProcessing ? (
                          <>
                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                            Traitement...
                          </>
                        ) : (
                          <>
                            <Check className="h-4 w-4" />
                            Payer {prix && formatPrice(prix.prixTTC)} FCFA
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Summary Sidebar */}
            <div className="lg:col-span-1">
              <Card className="sticky top-24">
                <CardHeader>
                  <CardTitle className="text-lg">Récapitulatif</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {gareDepart && gareArrivee ? (
                    <>
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <MapPin className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Trajet</p>
                          <p className="font-medium">
                            {GARES_PRINCIPALES.find(g => g.id === gareDepart)?.nom}
                          </p>
                          <p className="text-sm text-muted-foreground">vers</p>
                          <p className="font-medium">
                            {GARES_PRINCIPALES.find(g => g.id === gareArrivee)?.nom}
                          </p>
                        </div>
                      </div>

                      {dateVoyage && (
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                            <Calendar className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Date</p>
                            <p className="font-medium">
                              {new Date(dateVoyage).toLocaleDateString("fr-FR", {
                                weekday: "long",
                                day: "numeric",
                                month: "long",
                              })}
                            </p>
                          </div>
                        </div>
                      )}

                      {currentStep >= 2 && (
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                            <Train className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Train & Classe</p>
                            <p className="font-medium">
                              {TYPES_TRAIN.find(t => t.id === typeTrain)?.nom} - {CLASSES_VOITURE.find(c => c.id === classeVoiture)?.nom}
                            </p>
                          </div>
                        </div>
                      )}

                      {prix && (
                        <div className="border-t pt-4 space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Montant H.T.</span>
                            <span>{formatPrice(prix.prixHT)} FCFA</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">TVA (18%)</span>
                            <span>{formatPrice(prix.tva)} FCFA</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">CSS</span>
                            <span>{formatPrice(prix.css)} FCFA</span>
                          </div>
                          <div className="flex justify-between font-bold text-lg pt-2 border-t">
                            <span>Total TTC</span>
                            <span className="text-primary">{formatPrice(prix.prixTTC)} FCFA</span>
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      Sélectionnez votre trajet pour voir le récapitulatif
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
