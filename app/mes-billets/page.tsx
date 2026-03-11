"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Ticket, Search, Download, Share2, X, Calendar, Edit, AlertTriangle, Check, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Header } from "@/components/header";
import { BilletTrain } from "@/components/billet-train";
import { useBilletStore } from "@/lib/store";
import { GARES_PRINCIPALES, TYPES_TRAIN, CLASSES_VOITURE, calculerPrix, type Billet } from "@/lib/data";

function MesBilletsContent() {
  const searchParams = useSearchParams();
  const nouveauBilletId = searchParams.get("nouveau");
  
  const billets = useBilletStore((state) => state.billets);
  const annulerBillet = useBilletStore((state) => state.annulerBillet);
  const updateBillet = useBilletStore((state) => state.updateBillet);
  
  const [searchTerm, setSearchTerm] = useState("");
  const [showNewTicketAlert, setShowNewTicketAlert] = useState(false);
  const [selectedBillet, setSelectedBillet] = useState<Billet | null>(null);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [modifyDialogOpen, setModifyDialogOpen] = useState(false);
  const [cancelResult, setCancelResult] = useState<{ success: boolean; remboursement: number } | null>(null);
  
  // Modification state
  const [newDate, setNewDate] = useState("");
  const [newTypeTrain, setNewTypeTrain] = useState("");
  const [newClasse, setNewClasse] = useState("");

  useEffect(() => {
    if (nouveauBilletId) {
      setShowNewTicketAlert(true);
      const timer = setTimeout(() => setShowNewTicketAlert(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [nouveauBilletId]);

  const filteredBillets = billets.filter((billet) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      billet.numeroBillet.toLowerCase().includes(searchLower) ||
      billet.nomVoyageur.toLowerCase().includes(searchLower) ||
      billet.telephone.includes(searchTerm)
    );
  });

  const billetsValides = filteredBillets.filter((b) => b.statut === "valide");
  const billetsUtilises = filteredBillets.filter((b) => b.statut === "utilise");
  const billetsAnnules = filteredBillets.filter((b) => b.statut === "annule");

  const handleAnnuler = () => {
    if (!selectedBillet) return;
    const result = annulerBillet(selectedBillet.id);
    setCancelResult({ success: true, remboursement: result.remboursement });
    setCancelDialogOpen(false);
    setSelectedBillet(null);
  };

  const handleModifier = () => {
    if (!selectedBillet) return;
    
    const updates: Partial<Billet> = {};
    if (newDate) {
      const voyageDate = new Date(newDate);
      updates.dateVoyage = voyageDate.toLocaleDateString("fr-FR");
      updates.dateValidite = voyageDate.toLocaleDateString("fr-FR");
    }
    if (newTypeTrain) updates.typeTrain = newTypeTrain;
    if (newClasse) {
      updates.classeVoiture = newClasse;
      // Recalculate price
      const prix = calculerPrix(
        selectedBillet.gareDepart,
        selectedBillet.gareArrivee,
        newClasse,
        selectedBillet.categorieVoyageur,
        selectedBillet.typeVoyage
      );
      updates.prixHT = prix.prixHT;
      updates.tva = prix.tva;
      updates.prixTTC = prix.prixTTC;
    }
    
    updateBillet(selectedBillet.id, updates);
    setModifyDialogOpen(false);
    setSelectedBillet(null);
    setNewDate("");
    setNewTypeTrain("");
    setNewClasse("");
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("fr-FR").format(price);
  };

  const handleDownload = (billet: Billet) => {
    // In a real app, this would generate and download a PDF
    alert(`Le billet ${billet.numeroBillet} sera téléchargé`);
  };

  const handleShare = (billet: Billet) => {
    if (navigator.share) {
      navigator.share({
        title: `Billet SETRAG - ${billet.numeroBillet}`,
        text: `Mon billet de train SETRAG de ${GARES_PRINCIPALES.find(g => g.id === billet.gareDepart)?.nom} à ${GARES_PRINCIPALES.find(g => g.id === billet.gareArrivee)?.nom}`,
        url: window.location.href,
      });
    } else {
      alert("Partage non disponible sur ce navigateur");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Title */}
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
              Mes Billets
            </h1>
            <p className="text-muted-foreground">
              Consultez, modifiez ou annulez vos réservations
            </p>
          </div>

          {/* New Ticket Alert */}
          {showNewTicketAlert && (
            <Alert className="mb-6 border-green-500 bg-green-50">
              <Check className="h-4 w-4 text-green-600" />
              <AlertTitle className="text-green-800">Réservation confirmée !</AlertTitle>
              <AlertDescription className="text-green-700">
                Votre billet a été réservé avec succès. Vous pouvez le consulter ci-dessous.
              </AlertDescription>
            </Alert>
          )}

          {/* Cancel Result Alert */}
          {cancelResult && (
            <Alert className="mb-6 border-amber-500 bg-amber-50">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <AlertTitle className="text-amber-800">Billet annulé</AlertTitle>
              <AlertDescription className="text-amber-700">
                Remboursement de {formatPrice(cancelResult.remboursement)} FCFA (après 15% de pénalité) 
                sera crédité sur votre compte Airtel Money.
              </AlertDescription>
              <Button 
                variant="ghost" 
                size="sm" 
                className="absolute top-2 right-2"
                onClick={() => setCancelResult(null)}
              >
                <X className="h-4 w-4" />
              </Button>
            </Alert>
          )}

          {/* Search */}
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="flex gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Rechercher par numéro, nom ou téléphone..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tickets Tabs */}
          <Tabs defaultValue="valides" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="valides" className="gap-2">
                <Ticket className="h-4 w-4" />
                Valides ({billetsValides.length})
              </TabsTrigger>
              <TabsTrigger value="utilises" className="gap-2">
                <Check className="h-4 w-4" />
                Utilisés ({billetsUtilises.length})
              </TabsTrigger>
              <TabsTrigger value="annules" className="gap-2">
                <X className="h-4 w-4" />
                Annulés ({billetsAnnules.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="valides" className="space-y-6">
              {billetsValides.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center">
                    <Ticket className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium text-foreground mb-2">Aucun billet valide</h3>
                    <p className="text-muted-foreground mb-4">
                      Vous n'avez pas encore de billet en cours de validité.
                    </p>
                    <Button asChild>
                      <a href="/reservation">Réserver un billet</a>
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                billetsValides.map((billet) => (
                  <div key={billet.id} className="space-y-3">
                    <BilletTrain billet={billet} />
                    <div className="flex flex-wrap gap-2 justify-end">
                      <Button variant="outline" size="sm" onClick={() => handleDownload(billet)}>
                        <Download className="h-4 w-4 mr-2" />
                        Télécharger
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleShare(billet)}>
                        <Share2 className="h-4 w-4 mr-2" />
                        Partager
                      </Button>
                      <Dialog open={modifyDialogOpen && selectedBillet?.id === billet.id} onOpenChange={(open) => {
                        setModifyDialogOpen(open);
                        if (open) setSelectedBillet(billet);
                      }}>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            <Edit className="h-4 w-4 mr-2" />
                            Modifier
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Modifier le billet</DialogTitle>
                            <DialogDescription>
                              Vous pouvez modifier la date, le type de train ou la classe.
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4 py-4">
                            <div className="space-y-2">
                              <Label htmlFor="newDate">Nouvelle date de voyage</Label>
                              <Input
                                id="newDate"
                                type="date"
                                value={newDate}
                                onChange={(e) => setNewDate(e.target.value)}
                                min={new Date().toISOString().split("T")[0]}
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="newTrain">Type de train</Label>
                              <Select value={newTypeTrain} onValueChange={setNewTypeTrain}>
                                <SelectTrigger>
                                  <SelectValue placeholder="Garder le même" />
                                </SelectTrigger>
                                <SelectContent>
                                  {TYPES_TRAIN.map((type) => (
                                    <SelectItem key={type.id} value={type.id}>
                                      {type.nom}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="newClasse">Classe de voiture</Label>
                              <Select value={newClasse} onValueChange={setNewClasse}>
                                <SelectTrigger>
                                  <SelectValue placeholder="Garder la même" />
                                </SelectTrigger>
                                <SelectContent>
                                  {CLASSES_VOITURE.map((classe) => (
                                    <SelectItem key={classe.id} value={classe.id}>
                                      {classe.nom}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          <DialogFooter>
                            <Button variant="outline" onClick={() => setModifyDialogOpen(false)}>
                              Annuler
                            </Button>
                            <Button onClick={handleModifier} disabled={!newDate && !newTypeTrain && !newClasse}>
                              Confirmer les modifications
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                      <Dialog open={cancelDialogOpen && selectedBillet?.id === billet.id} onOpenChange={(open) => {
                        setCancelDialogOpen(open);
                        if (open) setSelectedBillet(billet);
                      }}>
                        <DialogTrigger asChild>
                          <Button variant="destructive" size="sm">
                            <X className="h-4 w-4 mr-2" />
                            Annuler
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Confirmer l'annulation</DialogTitle>
                            <DialogDescription>
                              Êtes-vous sûr de vouloir annuler ce billet ?
                            </DialogDescription>
                          </DialogHeader>
                          <div className="py-4">
                            <Alert variant="destructive">
                              <AlertTriangle className="h-4 w-4" />
                              <AlertTitle>Attention</AlertTitle>
                              <AlertDescription>
                                Une pénalité de 15% sera appliquée. Vous serez remboursé de {formatPrice(Math.round(billet.prixTTC * 0.85))} FCFA via Airtel Money.
                              </AlertDescription>
                            </Alert>
                          </div>
                          <DialogFooter>
                            <Button variant="outline" onClick={() => setCancelDialogOpen(false)}>
                              Garder le billet
                            </Button>
                            <Button variant="destructive" onClick={handleAnnuler}>
                              Confirmer l'annulation
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                ))
              )}
            </TabsContent>

            <TabsContent value="utilises" className="space-y-6">
              {billetsUtilises.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center">
                    <Check className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium text-foreground mb-2">Aucun voyage effectué</h3>
                    <p className="text-muted-foreground">
                      Vos billets utilisés apparaîtront ici.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                billetsUtilises.map((billet) => (
                  <BilletTrain key={billet.id} billet={billet} />
                ))
              )}
            </TabsContent>

            <TabsContent value="annules" className="space-y-6">
              {billetsAnnules.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center">
                    <X className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium text-foreground mb-2">Aucun billet annulé</h3>
                    <p className="text-muted-foreground">
                      Vos billets annulés apparaîtront ici.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                billetsAnnules.map((billet) => (
                  <BilletTrain key={billet.id} billet={billet} />
                ))
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}

export default function MesBilletsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center">Chargement...</div>}>
      <MesBilletsContent />
    </Suspense>
  );
}
