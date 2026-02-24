import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Sprout, ShoppingCart, Calendar, Droplets, Flower2, Bug, Star,
  ArrowLeft, Printer, RefreshCw, CheckCircle2, Circle, Sun,
  CloudRain, Package, Leaf, Info, DollarSign, Clock, Lightbulb
} from "lucide-react";
import gtgLogo from "@assets/GTG_Text_Logo__1771974265275.png";
import gtgRunner from "@assets/GTG_website_runner_1771974265276.png";
import leafIcon from "@assets/leafgt1_1771974265276.png";

interface Plant {
  name: string;
  variety: string;
  type: string;
  spacing: string;
  sunNeeds: string;
  waterNeeds: string;
  daysToHarvest: string;
  notes: string;
  isHeirloom: boolean;
  isOrganic: boolean;
}

interface SetupStep {
  step: number;
  title: string;
  description: string;
  estimatedTime: string;
  tips: string;
}

interface ShoppingItem {
  category: string;
  item: string;
  quantity: string;
  estimatedCost: number;
  priority: string;
  notes: string;
}

interface CalendarMonth {
  month: string;
  activities: string[];
  plantsToStart: string[];
  plantsToTransplant: string[];
  plantsToHarvest: string[];
}

interface PollinatorPlant {
  name: string;
  benefit: string;
  bloomSeason: string;
}

interface PestDeterrent {
  plant: string;
  deters: string;
  placement: string;
}

interface GardenPlan {
  gardenOverview: {
    title: string;
    summary: string;
    feasibilityScore: number;
    bestSeason: string;
  };
  recommendedPlants: Plant[];
  setupInstructions: SetupStep[];
  shoppingList: ShoppingItem[];
  plantingCalendar: CalendarMonth[];
  careSchedule: {
    watering: { frequency: string; amount: string; tips: string[] };
    fertilizing: { schedule: string; recommendations: string[] };
    maintenance: string[];
  };
  pollinatorPlants: PollinatorPlant[];
  pestDeterrents: PestDeterrent[];
  budgetBreakdown: { totalEstimated: number; categories: { name: string; amount: number }[] };
  beginnerTips: string[];
}

const typeColors: Record<string, string> = {
  vegetable: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  herb: "bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-300",
  fruit: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  flower: "bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-300",
  pollinator: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
};

const priorityColors: Record<string, string> = {
  essential: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
  recommended: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
  optional: "bg-secondary text-secondary-foreground",
};

const categoryIcons: Record<string, React.ReactNode> = {
  seeds: <Sprout className="w-4 h-4" />,
  soil: <Package className="w-4 h-4" />,
  tools: <Package className="w-4 h-4" />,
  containers: <Package className="w-4 h-4" />,
  amendments: <Leaf className="w-4 h-4" />,
  other: <Package className="w-4 h-4" />,
};

export default function GardenResults() {
  const [, setLocation] = useLocation();
  const [plan, setPlan] = useState<GardenPlan | null>(null);
  const [formData, setFormData] = useState<Record<string, string> | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("gardenPlan");
    const storedForm = localStorage.getItem("gardenFormData");
    if (stored) {
      try {
        setPlan(JSON.parse(stored));
      } catch {
        setLocation("/plan");
      }
    } else {
      setLocation("/plan");
    }
    if (storedForm) {
      try {
        setFormData(JSON.parse(storedForm));
      } catch {
        /* noop */
      }
    }
  }, [setLocation]);

  if (!plan) return null;

  const totalEstimated =
    plan.budgetBreakdown?.totalEstimated ||
    plan.shoppingList?.reduce((sum, item) => sum + (item.estimatedCost || 0), 0) ||
    0;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="w-full px-6 py-4 flex items-center justify-between border-b border-border bg-card sticky top-0 z-50 print:hidden">
        <button onClick={() => setLocation("/")} data-testid="button-logo-back">
          <img src={gtgLogo} alt="Green Thumb Gardening" className="h-10 object-contain" />
        </button>
        <div className="flex items-center gap-3 flex-wrap justify-end">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setLocation("/plan")}
            data-testid="button-new-plan"
          >
            <RefreshCw className="w-4 h-4 mr-1.5" />
            New Plan
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.print()}
            data-testid="button-print"
          >
            <Printer className="w-4 h-4 mr-1.5" />
            Print Plan
          </Button>
        </div>
      </header>

      <div className="bg-gradient-to-b from-card to-background border-b border-border px-6 py-10 print:py-6">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-start gap-4 flex-wrap">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-3">
                <Badge className="bg-primary/10 text-primary border-0 text-xs">
                  <CheckCircle2 className="w-3 h-3 mr-1" />
                  Plan Generated
                </Badge>
                {formData?.location && (
                  <Badge variant="outline" className="text-xs">
                    {formData.location}
                  </Badge>
                )}
                {formData?.experienceLevel && (
                  <Badge variant="outline" className="text-xs capitalize">
                    {formData.experienceLevel}
                  </Badge>
                )}
              </div>
              <h1
                className="text-3xl md:text-4xl font-bold mb-3 leading-tight"
                style={{ fontFamily: "Candara, Georgia, serif" }}
                data-testid="text-plan-title"
              >
                {plan.gardenOverview.title}
              </h1>
              <p className="text-muted-foreground leading-relaxed mb-4 max-w-2xl" data-testid="text-plan-summary">
                {plan.gardenOverview.summary}
              </p>
              <div className="flex flex-wrap gap-4">
                <div className="flex items-center gap-2 text-sm">
                  <Star className="w-4 h-4 text-amber-500" />
                  <span className="font-medium">Feasibility:</span>
                  <span className="text-muted-foreground">{plan.gardenOverview.feasibilityScore}/10</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="w-4 h-4 text-primary" />
                  <span className="font-medium">Best Season:</span>
                  <span className="text-muted-foreground">{plan.gardenOverview.bestSeason}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <DollarSign className="w-4 h-4 text-primary" />
                  <span className="font-medium">Est. Budget:</span>
                  <span className="text-muted-foreground">${totalEstimated.toFixed(0)}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Sprout className="w-4 h-4 text-primary" />
                  <span className="font-medium">Plants:</span>
                  <span className="text-muted-foreground">{plan.recommendedPlants?.length || 0} recommended</span>
                </div>
              </div>
            </div>
            <div className="hidden md:block opacity-20 flex-shrink-0">
              <img src={leafIcon} alt="" className="w-24 h-32 object-contain" />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto w-full px-4 md:px-6 py-8 flex-1">
        <Tabs defaultValue="plants" className="w-full">
          <TabsList className="flex flex-wrap h-auto gap-1 mb-6 bg-card border border-card-border p-1 print:hidden" data-testid="tabs-main">
            <TabsTrigger value="plants" className="gap-1.5 text-xs" data-testid="tab-plants">
              <Sprout className="w-3.5 h-3.5" /> Plants ({plan.recommendedPlants?.length || 0})
            </TabsTrigger>
            <TabsTrigger value="setup" className="gap-1.5 text-xs" data-testid="tab-setup">
              <Package className="w-3.5 h-3.5" /> Setup
            </TabsTrigger>
            <TabsTrigger value="shopping" className="gap-1.5 text-xs" data-testid="tab-shopping">
              <ShoppingCart className="w-3.5 h-3.5" /> Shopping
            </TabsTrigger>
            <TabsTrigger value="calendar" className="gap-1.5 text-xs" data-testid="tab-calendar">
              <Calendar className="w-3.5 h-3.5" /> Calendar
            </TabsTrigger>
            <TabsTrigger value="care" className="gap-1.5 text-xs" data-testid="tab-care">
              <Droplets className="w-3.5 h-3.5" /> Care
            </TabsTrigger>
            <TabsTrigger value="ecology" className="gap-1.5 text-xs" data-testid="tab-ecology">
              <Flower2 className="w-3.5 h-3.5" /> Ecology
            </TabsTrigger>
            {plan.beginnerTips?.length > 0 && (
              <TabsTrigger value="tips" className="gap-1.5 text-xs" data-testid="tab-tips">
                <Lightbulb className="w-3.5 h-3.5" /> Tips
              </TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="plants" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {plan.recommendedPlants?.map((plant, i) => (
                <Card key={i} className="hover-elevate" data-testid={`card-plant-${i}`}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <CardTitle className="text-base" style={{ fontFamily: "Candara, Georgia, serif" }}>
                          {plant.name}
                        </CardTitle>
                        <p className="text-xs text-muted-foreground mt-0.5">{plant.variety}</p>
                      </div>
                      <div className="flex gap-1 flex-wrap justify-end flex-shrink-0">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${typeColors[plant.type] || "bg-secondary text-secondary-foreground"}`}>
                          {plant.type}
                        </span>
                        {plant.isHeirloom && (
                          <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300">
                            Heirloom
                          </span>
                        )}
                        {plant.isOrganic && (
                          <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300">
                            Organic
                          </span>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0 space-y-3">
                    <p className="text-sm text-muted-foreground leading-relaxed">{plant.notes}</p>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="flex items-center gap-1.5">
                        <Sun className="w-3.5 h-3.5 text-amber-500" />
                        <span className="text-muted-foreground capitalize">{plant.sunNeeds}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <CloudRain className="w-3.5 h-3.5 text-blue-500" />
                        <span className="text-muted-foreground capitalize">{plant.waterNeeds} water</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-primary" />
                        <span className="text-muted-foreground">{plant.daysToHarvest} days</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Leaf className="w-3.5 h-3.5 text-primary" />
                        <span className="text-muted-foreground">{plant.spacing} apart</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="setup" className="space-y-4">
            {plan.setupInstructions?.map((step, i) => (
              <div
                key={i}
                className="flex gap-4 bg-card border border-card-border rounded-lg p-5 hover-elevate"
                data-testid={`card-setup-step-${i}`}
              >
                <div className="flex-shrink-0">
                  <div
                    className="w-10 h-10 rounded-full text-primary-foreground flex items-center justify-center font-bold text-sm"
                    style={{ background: "hsl(var(--primary))" }}
                  >
                    {step.step}
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 flex-wrap mb-2">
                    <h3 className="font-semibold text-sm" style={{ fontFamily: "Candara, Georgia, serif" }}>
                      {step.title}
                    </h3>
                    <Badge variant="outline" className="text-xs">
                      <Clock className="w-3 h-3 mr-1" />
                      {step.estimatedTime}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2 leading-relaxed">{step.description}</p>
                  {step.tips && (
                    <div className="flex items-start gap-2 text-xs bg-primary/5 border border-primary/15 rounded-md p-3">
                      <Info className="w-3.5 h-3.5 text-primary mt-0.5 flex-shrink-0" />
                      <span className="text-muted-foreground">{step.tips}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </TabsContent>

          <TabsContent value="shopping" className="space-y-4">
            <div className="bg-card border border-card-border rounded-lg p-5 mb-4">
              <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
                <h3 className="font-semibold" style={{ fontFamily: "Candara, Georgia, serif" }}>
                  Budget Breakdown
                </h3>
                <div className="text-lg font-bold text-primary">
                  ${totalEstimated.toFixed(0)} total
                </div>
              </div>
              {plan.budgetBreakdown?.categories?.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {plan.budgetBreakdown.categories.map((cat, i) => (
                    <div key={i} className="bg-background rounded-md p-3" data-testid={`budget-category-${i}`}>
                      <div className="text-xs text-muted-foreground mb-1">{cat.name}</div>
                      <div className="font-semibold text-sm">${cat.amount.toFixed(0)}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              {["essential", "recommended", "optional"].map((priority) => {
                const items = plan.shoppingList?.filter((i) => i.priority === priority) || [];
                if (!items.length) return null;
                return (
                  <div key={priority}>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 mt-4">
                      {priority} items ({items.length})
                    </h4>
                    <div className="space-y-2">
                      {items.map((item, i) => (
                        <div
                          key={i}
                          className="flex items-start gap-3 bg-card border border-card-border rounded-lg p-4 hover-elevate"
                          data-testid={`card-shopping-item-${priority}-${i}`}
                        >
                          <div className="w-8 h-8 rounded-md bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
                            {categoryIcons[item.category] || <Package className="w-4 h-4" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2 flex-wrap">
                              <div>
                                <p className="text-sm font-medium">{item.item}</p>
                                <p className="text-xs text-muted-foreground">{item.quantity}</p>
                              </div>
                              <div className="text-right flex-shrink-0">
                                <p className="text-sm font-semibold">${item.estimatedCost?.toFixed(0) || "—"}</p>
                                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${priorityColors[item.priority] || "bg-secondary text-secondary-foreground"}`}>
                                  {item.priority}
                                </span>
                              </div>
                            </div>
                            {item.notes && (
                              <p className="text-xs text-muted-foreground mt-1">{item.notes}</p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="calendar" className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {plan.plantingCalendar?.map((month, i) => {
                const hasContent =
                  month.activities?.length > 0 ||
                  month.plantsToStart?.length > 0 ||
                  month.plantsToTransplant?.length > 0 ||
                  month.plantsToHarvest?.length > 0;

                return (
                  <Card
                    key={i}
                    className={`hover-elevate ${!hasContent ? "opacity-50" : ""}`}
                    data-testid={`card-calendar-month-${i}`}
                  >
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm" style={{ fontFamily: "Candara, Georgia, serif" }}>
                        {month.month}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0 space-y-2">
                      {month.plantsToStart?.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-primary mb-1">Start Indoors:</p>
                          <div className="flex flex-wrap gap-1">
                            {month.plantsToStart.map((p, j) => (
                              <span key={j} className="text-xs bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 px-2 py-0.5 rounded-full">
                                {p}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      {month.plantsToTransplant?.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-amber-600 mb-1">Transplant:</p>
                          <div className="flex flex-wrap gap-1">
                            {month.plantsToTransplant.map((p, j) => (
                              <span key={j} className="text-xs bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300 px-2 py-0.5 rounded-full">
                                {p}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      {month.plantsToHarvest?.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-emerald-600 mb-1">Harvest:</p>
                          <div className="flex flex-wrap gap-1">
                            {month.plantsToHarvest.map((p, j) => (
                              <span key={j} className="text-xs bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300 px-2 py-0.5 rounded-full">
                                {p}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      {month.activities?.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-muted-foreground mb-1">Activities:</p>
                          <ul className="space-y-1">
                            {month.activities.map((a, j) => (
                              <li key={j} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                                <Circle className="w-2 h-2 mt-1 flex-shrink-0 text-primary" />
                                {a}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {!hasContent && (
                        <p className="text-xs text-muted-foreground italic">Rest period — minimal activity needed.</p>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="care" className="space-y-6">
            <Card data-testid="card-watering">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base" style={{ fontFamily: "Candara, Georgia, serif" }}>
                  <Droplets className="w-5 h-5 text-blue-500" />
                  Watering Schedule
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-background rounded-md p-3">
                    <p className="text-xs text-muted-foreground mb-1">Frequency</p>
                    <p className="text-sm font-medium">{plan.careSchedule?.watering?.frequency}</p>
                  </div>
                  <div className="bg-background rounded-md p-3">
                    <p className="text-xs text-muted-foreground mb-1">Amount</p>
                    <p className="text-sm font-medium">{plan.careSchedule?.watering?.amount}</p>
                  </div>
                </div>
                {plan.careSchedule?.watering?.tips?.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Tips</p>
                    <ul className="space-y-2">
                      {plan.careSchedule.watering.tips.map((tip, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm">
                          <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                          <span className="text-muted-foreground">{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card data-testid="card-fertilizing">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base" style={{ fontFamily: "Candara, Georgia, serif" }}>
                  <Sprout className="w-5 h-5 text-primary" />
                  Fertilizing Schedule
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="bg-background rounded-md p-3">
                  <p className="text-xs text-muted-foreground mb-1">Schedule</p>
                  <p className="text-sm">{plan.careSchedule?.fertilizing?.schedule}</p>
                </div>
                {plan.careSchedule?.fertilizing?.recommendations?.length > 0 && (
                  <ul className="space-y-2">
                    {plan.careSchedule.fertilizing.recommendations.map((rec, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                        <span className="text-muted-foreground">{rec}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>

            {plan.careSchedule?.maintenance?.length > 0 && (
              <Card data-testid="card-maintenance">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base" style={{ fontFamily: "Candara, Georgia, serif" }}>
                    <Package className="w-5 h-5 text-primary" />
                    General Maintenance
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {plan.careSchedule.maintenance.map((task, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                        <span className="text-muted-foreground">{task}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="ecology" className="space-y-6">
            {plan.pollinatorPlants?.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Flower2 className="w-5 h-5 text-primary" />
                  <h3 className="font-semibold" style={{ fontFamily: "Candara, Georgia, serif" }}>
                    Pollinator-Supportive Plants
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {plan.pollinatorPlants.map((p, i) => (
                    <div
                      key={i}
                      className="bg-card border border-card-border rounded-lg p-4 hover-elevate"
                      data-testid={`card-pollinator-${i}`}
                    >
                      <p className="font-medium text-sm mb-1">{p.name}</p>
                      <p className="text-xs text-muted-foreground mb-2">{p.benefit}</p>
                      <Badge variant="outline" className="text-xs">
                        <Calendar className="w-3 h-3 mr-1" />
                        {p.bloomSeason}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {plan.pestDeterrents?.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Bug className="w-5 h-5 text-primary" />
                  <h3 className="font-semibold" style={{ fontFamily: "Candara, Georgia, serif" }}>
                    Natural Pest Deterrents
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {plan.pestDeterrents.map((p, i) => (
                    <div
                      key={i}
                      className="bg-card border border-card-border rounded-lg p-4 hover-elevate"
                      data-testid={`card-pest-deterrent-${i}`}
                    >
                      <p className="font-medium text-sm mb-1">{p.plant}</p>
                      <p className="text-xs text-muted-foreground mb-1">
                        <span className="font-medium">Deters: </span>{p.deters}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        <span className="font-medium">Where to plant: </span>{p.placement}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </TabsContent>

          {plan.beginnerTips?.length > 0 && (
            <TabsContent value="tips">
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground mb-4">
                  Personalized advice based on your experience level and garden setup.
                </p>
                {plan.beginnerTips.map((tip, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 bg-card border border-card-border rounded-lg p-4 hover-elevate"
                    data-testid={`card-tip-${i}`}
                  >
                    <div className="w-8 h-8 rounded-md bg-primary/10 text-primary flex items-center justify-center flex-shrink-0 text-sm font-bold">
                      {i + 1}
                    </div>
                    <p className="text-sm text-foreground leading-relaxed">{tip}</p>
                  </div>
                ))}
              </div>
            </TabsContent>
          )}
        </Tabs>

        <div className="mt-10 flex justify-center print:hidden">
          <Button
            size="lg"
            onClick={() => setLocation("/plan")}
            variant="outline"
            data-testid="button-create-new-plan"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Create Another Garden Plan
          </Button>
        </div>
      </div>

      <div className="w-full overflow-hidden border-t border-border mt-6 print:hidden">
        <img
          src={gtgRunner}
          alt=""
          className="w-full object-cover opacity-40"
          style={{ maxHeight: "70px" }}
        />
      </div>

      <footer className="border-t border-border bg-card px-6 py-6 print:hidden">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <img src={gtgLogo} alt="Green Thumb Gardening" className="h-8 object-contain" />
          <p className="text-sm text-muted-foreground">
            © 2026 Green Thumb Gardening. Powered by Claude AI.
          </p>
        </div>
      </footer>
    </div>
  );
}
