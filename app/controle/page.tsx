"use client";

import { useState, useEffect, useRef } from "react";
import { QrCode, Camera, CheckCircle2, XCircle, AlertTriangle, Search, Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Header } from "@/components/header";
import { BilletTrain } from "@/components/billet-train";
import { useBilletStore } from "@/lib/store";
import { GARES_PRINCIPALES, type Billet } from "@/lib/data";
import { cn } from "@/lib/utils";

export default function ControlePage() {
  const getBilletByQR = useBilletStore((state) => state.getBilletByQR);
  const getBilletById = useBilletStore((state) => state.getBilletById);
  const utiliserBillet = useBilletStore((state) => state.utiliserBillet);
  const billets = useBilletStore((state) => state.billets);
  
  const [qrInput, setQrInput] = useState("");
  const [searchResult, setSearchResult] = useState<{
    status: "idle" | "valid" | "used" | "cancelled" | "not-found";
    billet?: Billet;
  }>({ status: "idle" });
  const [recentScans, setRecentScans] = useState<{ billet: Billet; time: string; action: "validated" | "rejected" }[]>([]);
  const [manualSearch, setManualSearch] = useState("");

  const handleQRScan = () => {
    if (!qrInput.trim()) return;
    
    const billet = getBilletByQR(qrInput.trim());
    
    if (!billet) {
      setSearchResult({ status: "not-found" });
      return;
    }
    
    if (billet.statut === "annule") {
      setSearchResult({ status: "cancelled", billet });
      setRecentScans((prev) => [{
        billet,
        time: new Date().toLocaleTimeString("fr-FR"),
        action: "rejected"
      }, ...prev.slice(0, 9)]);
      return;
    }
    
    if (billet.statut === "utilise") {
      setSearchResult({ status: "used", billet });
      setRecentScans((prev) => [{
        billet,
        time: new Date().toLocaleTimeString("fr-FR"),
        action: "rejected"
      }, ...prev.slice(0, 9)]);
      return;
    }
    
    setSearchResult({ status: "valid", billet });
  };

  const handleValidate = () => {
    if (searchResult.billet && searchResult.status === "valid") {
      utiliserBillet(searchResult.billet.id);
      setRecentScans((prev) => [{
        billet: { ...searchResult.billet!, statut: "utilise" },
        time: new Date().toLocaleTimeString("fr-FR"),
        action: "validated"
      }, ...prev.slice(0, 9)]);
      setSearchResult({ status: "idle" });
      setQrInput("");
    }
  };

  const handleManualSearch = () => {
    if (!manualSearch.trim()) return;
    
    const billet = billets.find(
      (b) => b.numeroBillet.toLowerCase() === manualSearch.trim().toLowerCase()
    );
    
    if (!billet) {
      setSearchResult({ status: "not-found" });
      return;
    }
    
    setSearchResult({
      status: billet.statut === "valide" ? "valid" : billet.statut === "utilise" ? "used" : "cancelled",
      billet,
    });
  };

  const resetSearch = () => {
    setSearchResult({ status: "idle" });
    setQrInput("");
    setManualSearch("");
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Title */}
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
              Contrôle des billets
            </h1>
            <p className="text-muted-foreground">
              Scanner ou rechercher un billet pour vérifier sa validité
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Scanner Section */}
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <QrCode className="h-5 w-5" />
                    Scanner le QR Code
                  </CardTitle>
                  <CardDescription>
                    Entrez le code QR du billet ou scannez-le avec la caméra
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Collez le code QR ici..."
                      value={qrInput}
                      onChange={(e) => setQrInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleQRScan()}
                    />
                    <Button onClick={handleQRScan}>
                      Vérifier
                    </Button>
                  </div>

                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-card px-2 text-muted-foreground">ou</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Recherche par numéro de billet</Label>
                    <div className="flex gap-2">
                      <Input
                        placeholder="Ex: G1234567890"
                        value={manualSearch}
                        onChange={(e) => setManualSearch(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleManualSearch()}
                      />
                      <Button variant="outline" onClick={handleManualSearch}>
                        <Search className="h-4 w-4 mr-2" />
                        Rechercher
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Result Display */}
              {searchResult.status !== "idle" && (
                <Card className={cn(
                  "border-2",
                  searchResult.status === "valid" && "border-green-500",
                  searchResult.status === "used" && "border-blue-500",
                  searchResult.status === "cancelled" && "border-red-500",
                  searchResult.status === "not-found" && "border-amber-500"
                )}>
                  <CardContent className="pt-6">
                    {searchResult.status === "not-found" && (
                      <Alert variant="destructive">
                        <XCircle className="h-4 w-4" />
                        <AlertTitle>Billet non trouvé</AlertTitle>
                        <AlertDescription>
                          Aucun billet ne correspond à ce code. Vérifiez le code et réessayez.
                        </AlertDescription>
                      </Alert>
                    )}

                    {searchResult.status === "valid" && searchResult.billet && (
                      <div className="space-y-4">
                        <Alert className="border-green-500 bg-green-50">
                          <CheckCircle2 className="h-4 w-4 text-green-600" />
                          <AlertTitle className="text-green-800">Billet valide</AlertTitle>
                          <AlertDescription className="text-green-700">
                            Ce billet est valide et peut être utilisé.
                          </AlertDescription>
                        </Alert>
                        
                        <BilletTrain billet={searchResult.billet} compact />
                        
                        <div className="flex gap-2 justify-end">
                          <Button variant="outline" onClick={resetSearch}>
                            Fermer
                          </Button>
                          <Button onClick={handleValidate} className="bg-green-600 hover:bg-green-700 text-white">
                            <CheckCircle2 className="h-4 w-4 mr-2" />
                            Valider le passage
                          </Button>
                        </div>
                      </div>
                    )}

                    {searchResult.status === "used" && searchResult.billet && (
                      <div className="space-y-4">
                        <Alert className="border-blue-500 bg-blue-50">
                          <AlertTriangle className="h-4 w-4 text-blue-600" />
                          <AlertTitle className="text-blue-800">Billet déjà utilisé</AlertTitle>
                          <AlertDescription className="text-blue-700">
                            Ce billet a déjà été validé et ne peut plus être utilisé.
                          </AlertDescription>
                        </Alert>
                        
                        <BilletTrain billet={searchResult.billet} compact />
                        
                        <div className="flex justify-end">
                          <Button variant="outline" onClick={resetSearch}>
                            Fermer
                          </Button>
                        </div>
                      </div>
                    )}

                    {searchResult.status === "cancelled" && searchResult.billet && (
                      <div className="space-y-4">
                        <Alert variant="destructive">
                          <XCircle className="h-4 w-4" />
                          <AlertTitle>Billet annulé</AlertTitle>
                          <AlertDescription>
                            Ce billet a été annulé et n'est plus valide.
                          </AlertDescription>
                        </Alert>
                        
                        <BilletTrain billet={searchResult.billet} compact />
                        
                        <div className="flex justify-end">
                          <Button variant="outline" onClick={resetSearch}>
                            Fermer
                          </Button>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Recent Scans Sidebar */}
            <div className="lg:col-span-1">
              <Card className="sticky top-24">
                <CardHeader>
                  <CardTitle className="text-lg">Contrôles récents</CardTitle>
                  <CardDescription>
                    Historique des derniers contrôles
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {recentScans.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <Ticket className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">Aucun contrôle effectué</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {recentScans.map((scan, index) => (
                        <div
                          key={`${scan.billet.id}-${index}`}
                          className={cn(
                            "flex items-center gap-3 p-3 rounded-lg",
                            scan.action === "validated" ? "bg-green-50" : "bg-red-50"
                          )}
                        >
                          {scan.action === "validated" ? (
                            <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0" />
                          ) : (
                            <XCircle className="h-5 w-5 text-red-600 shrink-0" />
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium truncate">
                              {scan.billet.nomVoyageur}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {GARES_PRINCIPALES.find(g => g.id === scan.billet.gareDepart)?.nom} → {GARES_PRINCIPALES.find(g => g.id === scan.billet.gareArrivee)?.nom}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {scan.time}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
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
