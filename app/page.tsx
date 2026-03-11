"use client";

import Link from "next/link";
import { Train, Ticket, Shield, Smartphone, Clock, MapPin, ArrowRight, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Header } from "@/components/header";
import { GARES_PRINCIPALES } from "@/lib/data";

const features = [
  {
    icon: Ticket,
    title: "Réservation Simple",
    description: "Réservez vos billets en quelques clics, choisissez votre classe et votre place.",
  },
  {
    icon: Smartphone,
    title: "Billet Numérique",
    description: "Recevez votre billet par email ou WhatsApp avec un QR code unique.",
  },
  {
    icon: CreditCard,
    title: "Paiement Airtel Money",
    description: "Payez facilement via Airtel Money, sécurisé et instantané.",
  },
  {
    icon: Shield,
    title: "Sécurisé",
    description: "QR code unique par billet, protection contre la duplication.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary via-primary/90 to-primary/80 py-20 md:py-32">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
        <div className="container mx-auto px-4 relative">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-secondary/90 px-4 py-2 text-sm font-medium text-secondary-foreground mb-6">
              <Train className="h-4 w-4" />
              Transgabonais - SETRAG
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-primary-foreground mb-6 text-balance">
              Voyagez à travers le Gabon en toute simplicité
            </h1>
            <p className="text-lg md:text-xl text-primary-foreground/80 mb-8 text-pretty">
              Réservez vos billets de train en ligne, payez via Airtel Money et recevez votre billet numérique instantanément.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/reservation">
                <Button size="lg" variant="secondary" className="gap-2 text-lg px-8">
                  Réserver un billet
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <Link href="/mes-billets">
                <Button size="lg" variant="outline" className="gap-2 text-lg px-8 bg-primary-foreground/10 text-primary-foreground border-primary-foreground/30 hover:bg-primary-foreground/20">
                  Mes billets
                </Button>
              </Link>
            </div>
          </div>
        </div>
        
        {/* Decorative train track */}
        <div className="absolute bottom-0 left-0 right-0 h-4 bg-gradient-to-r from-secondary via-secondary/50 to-secondary opacity-30" />
      </section>

      {/* Features Section */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Pourquoi choisir notre plateforme ?
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Une expérience de réservation moderne, rapide et sécurisée pour tous vos voyages en train.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature) => (
              <Card key={feature.title} className="border-border hover:border-primary/50 transition-colors">
                <CardHeader>
                  <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">{feature.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Gares Section */}
      <section className="py-16 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Nos gares desservies
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              De Owendo Virié à Franceville, traversez le Gabon avec le Transgabonais.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-4">
            {GARES_PRINCIPALES.map((gare, index) => (
              <div
                key={gare.id}
                className="flex items-center gap-3"
              >
                <div className="flex flex-col items-center">
                  <div className={`h-12 w-12 rounded-full flex items-center justify-center ${
                    index === 0 || index === GARES_PRINCIPALES.length - 1
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-secondary-foreground"
                  }`}>
                    <MapPin className="h-5 w-5" />
                  </div>
                  <span className="mt-2 text-sm font-medium text-foreground">{gare.nom}</span>
                  <span className="text-xs text-muted-foreground">{gare.type}</span>
                </div>
                {index < GARES_PRINCIPALES.length - 1 && (
                  <div className="hidden md:block h-0.5 w-12 bg-border self-start mt-6" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <Card className="bg-gradient-to-r from-primary to-primary/80 border-none">
            <CardContent className="p-8 md:p-12">
              <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="text-center md:text-left">
                  <h3 className="text-2xl md:text-3xl font-bold text-primary-foreground mb-4">
                    Prêt à voyager ?
                  </h3>
                  <p className="text-primary-foreground/80 text-lg max-w-md">
                    Réservez votre billet maintenant et profitez du confort du Transgabonais.
                  </p>
                </div>
                <Link href="/reservation">
                  <Button size="lg" variant="secondary" className="gap-2 text-lg px-8">
                    <Ticket className="h-5 w-5" />
                    Réserver maintenant
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
                <Train className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <span className="font-bold text-primary">SETRAG</span>
                <p className="text-xs text-muted-foreground">Transgabonais</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              2024 SETRAG. Tous droits réservés.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
