"use client";

import { Users, TrendingUp, Train, MapPin, CreditCard, Calendar } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Header } from "@/components/header";
import { 
  STATS_MENSUELLES, 
  STATS_PAR_GARE, 
  STATS_PAR_CLASSE,
} from "@/lib/data";
import { useBilletStore } from "@/lib/store";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const COLORS = ["#3b82f6", "#f59e0b", "#10b981", "#8b5cf6", "#ef4444", "#06b6d4"];

export default function StatistiquesPage() {
  const billets = useBilletStore((state) => state.billets);
  
  // Calculate real stats from stored billets
  const totalBillets = billets.length;
  const billetsValides = billets.filter(b => b.statut === "valide").length;
  const billetsUtilises = billets.filter(b => b.statut === "utilise").length;
  const billetsAnnules = billets.filter(b => b.statut === "annule").length;
  const totalRevenus = billets.filter(b => b.statut !== "annule").reduce((sum, b) => sum + b.prixTTC, 0);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("fr-FR").format(price);
  };

  // KPI Cards data
  const kpis = [
    {
      title: "Voyageurs ce mois",
      value: formatPrice(6200),
      change: "+12%",
      icon: Users,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      title: "Revenus mensuels",
      value: `${formatPrice(2800000)} FCFA`,
      change: "+8%",
      icon: TrendingUp,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      title: "Billets réservés",
      value: formatPrice(totalBillets + 847),
      change: "+15%",
      icon: Train,
      color: "text-secondary-foreground",
      bgColor: "bg-secondary",
    },
    {
      title: "Taux de remplissage",
      value: "78%",
      change: "+5%",
      icon: MapPin,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
    },
  ];

  // Pie chart data for ticket status
  const statusData = [
    { name: "Valides", value: billetsValides + 523, color: "#10b981" },
    { name: "Utilisés", value: billetsUtilises + 284, color: "#3b82f6" },
    { name: "Annulés", value: billetsAnnules + 40, color: "#ef4444" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Title */}
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
              Tableau de bord
            </h1>
            <p className="text-muted-foreground">
              Statistiques et rapports de fréquentation (données simulées)
            </p>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {kpis.map((kpi) => (
              <Card key={kpi.title}>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">{kpi.title}</p>
                      <p className="text-2xl font-bold mt-1">{kpi.value}</p>
                      <p className="text-sm text-green-600 font-medium mt-1">{kpi.change}</p>
                    </div>
                    <div className={`h-12 w-12 rounded-lg ${kpi.bgColor} flex items-center justify-center`}>
                      <kpi.icon className={`h-6 w-6 ${kpi.color}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Charts Section */}
          <Tabs defaultValue="voyageurs" className="space-y-6">
            <TabsList className="grid w-full max-w-md grid-cols-3">
              <TabsTrigger value="voyageurs">Voyageurs</TabsTrigger>
              <TabsTrigger value="revenus">Revenus</TabsTrigger>
              <TabsTrigger value="gares">Par Gare</TabsTrigger>
            </TabsList>

            <TabsContent value="voyageurs" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Line Chart - Évolution mensuelle */}
                <Card className="lg:col-span-2">
                  <CardHeader>
                    <CardTitle>Évolution mensuelle des voyageurs</CardTitle>
                    <CardDescription>Nombre de voyageurs par mois</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={STATS_MENSUELLES}>
                          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                          <XAxis dataKey="mois" className="text-xs" />
                          <YAxis className="text-xs" />
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: "hsl(var(--card))",
                              border: "1px solid hsl(var(--border))",
                              borderRadius: "var(--radius)"
                            }}
                          />
                          <Line
                            type="monotone"
                            dataKey="voyageurs"
                            stroke="hsl(var(--primary))"
                            strokeWidth={3}
                            dot={{ fill: "hsl(var(--primary))", strokeWidth: 2 }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                {/* Pie Chart - Status des billets */}
                <Card>
                  <CardHeader>
                    <CardTitle>État des billets</CardTitle>
                    <CardDescription>Répartition par statut</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={statusData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={100}
                            paddingAngle={5}
                            dataKey="value"
                          >
                            {statusData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Catégories de voyageurs */}
              <Card>
                <CardHeader>
                  <CardTitle>Répartition par classe</CardTitle>
                  <CardDescription>Nombre de voyageurs par classe de voiture</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={STATS_PAR_CLASSE}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis dataKey="classe" className="text-xs" />
                        <YAxis className="text-xs" />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: "hsl(var(--card))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "var(--radius)"
                          }}
                        />
                        <Bar dataKey="voyageurs" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="revenus" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Bar Chart - Revenus mensuels */}
                <Card>
                  <CardHeader>
                    <CardTitle>Revenus mensuels</CardTitle>
                    <CardDescription>En FCFA par mois</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={STATS_MENSUELLES}>
                          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                          <XAxis dataKey="mois" className="text-xs" />
                          <YAxis 
                            className="text-xs" 
                            tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`}
                          />
                          <Tooltip 
                            formatter={(value: number) => [`${formatPrice(value)} FCFA`, "Revenus"]}
                            contentStyle={{ 
                              backgroundColor: "hsl(var(--card))",
                              border: "1px solid hsl(var(--border))",
                              borderRadius: "var(--radius)"
                            }}
                          />
                          <Bar dataKey="revenus" fill="hsl(var(--secondary))" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                {/* Revenus par classe */}
                <Card>
                  <CardHeader>
                    <CardTitle>Revenus par classe</CardTitle>
                    <CardDescription>Contribution de chaque classe aux revenus</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={STATS_PAR_CLASSE}
                            cx="50%"
                            cy="50%"
                            outerRadius={100}
                            dataKey="revenus"
                            nameKey="classe"
                            label={({ classe, percent }) => `${classe}: ${(percent * 100).toFixed(0)}%`}
                          >
                            {STATS_PAR_CLASSE.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip 
                            formatter={(value: number) => [`${formatPrice(value)} FCFA`, "Revenus"]}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Table des revenus */}
              <Card>
                <CardHeader>
                  <CardTitle>Détail des revenus mensuels</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-left py-3 px-4 font-semibold">Mois</th>
                          <th className="text-right py-3 px-4 font-semibold">Voyageurs</th>
                          <th className="text-right py-3 px-4 font-semibold">Revenus</th>
                          <th className="text-right py-3 px-4 font-semibold">Moyenne/voyageur</th>
                        </tr>
                      </thead>
                      <tbody>
                        {STATS_MENSUELLES.map((stat) => (
                          <tr key={stat.mois} className="border-b border-border hover:bg-muted/50">
                            <td className="py-3 px-4">{stat.mois}</td>
                            <td className="py-3 px-4 text-right">{formatPrice(stat.voyageurs)}</td>
                            <td className="py-3 px-4 text-right font-medium">{formatPrice(stat.revenus)} FCFA</td>
                            <td className="py-3 px-4 text-right text-muted-foreground">
                              {formatPrice(Math.round(stat.revenus / stat.voyageurs))} FCFA
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="bg-muted/30 font-semibold">
                          <td className="py-3 px-4">Total</td>
                          <td className="py-3 px-4 text-right">
                            {formatPrice(STATS_MENSUELLES.reduce((sum, s) => sum + s.voyageurs, 0))}
                          </td>
                          <td className="py-3 px-4 text-right">
                            {formatPrice(STATS_MENSUELLES.reduce((sum, s) => sum + s.revenus, 0))} FCFA
                          </td>
                          <td className="py-3 px-4 text-right text-muted-foreground">-</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="gares" className="space-y-6">
              {/* Bar Chart - Par gare */}
              <Card>
                <CardHeader>
                  <CardTitle>Fréquentation par gare</CardTitle>
                  <CardDescription>Nombre de voyageurs par gare de départ</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-96">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={STATS_PAR_GARE} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis type="number" className="text-xs" />
                        <YAxis dataKey="gare" type="category" width={120} className="text-xs" />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: "hsl(var(--card))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "var(--radius)"
                          }}
                        />
                        <Bar dataKey="voyageurs" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Table par gare */}
              <Card>
                <CardHeader>
                  <CardTitle>Détail par gare</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-left py-3 px-4 font-semibold">Gare</th>
                          <th className="text-right py-3 px-4 font-semibold">Voyageurs</th>
                          <th className="text-right py-3 px-4 font-semibold">Revenus</th>
                          <th className="text-right py-3 px-4 font-semibold">Part</th>
                        </tr>
                      </thead>
                      <tbody>
                        {STATS_PAR_GARE.map((stat) => {
                          const totalVoyageurs = STATS_PAR_GARE.reduce((sum, s) => sum + s.voyageurs, 0);
                          const percentage = ((stat.voyageurs / totalVoyageurs) * 100).toFixed(1);
                          return (
                            <tr key={stat.gare} className="border-b border-border hover:bg-muted/50">
                              <td className="py-3 px-4 font-medium">{stat.gare}</td>
                              <td className="py-3 px-4 text-right">{formatPrice(stat.voyageurs)}</td>
                              <td className="py-3 px-4 text-right">{formatPrice(stat.revenus)} FCFA</td>
                              <td className="py-3 px-4 text-right">
                                <div className="flex items-center justify-end gap-2">
                                  <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
                                    <div 
                                      className="h-full bg-primary rounded-full" 
                                      style={{ width: `${percentage}%` }}
                                    />
                                  </div>
                                  <span className="text-sm text-muted-foreground w-12">{percentage}%</span>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}
