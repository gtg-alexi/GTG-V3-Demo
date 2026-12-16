// Shape of a garden plan. The live AI plan (POST /api/generate-garden-plan)
// and the fixed sample plan both use it, so every demo page works with either.

export interface Plant {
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

export interface SetupStep {
  step: number;
  title: string;
  description: string;
  estimatedTime: string;
  tips: string;
}

export interface ShoppingItem {
  category: string;
  item: string;
  quantity: string;
  estimatedCost: number;
  priority: string;
  notes: string;
}

export interface CalendarMonth {
  month: string;
  activities: string[];
  plantsToStart: string[];
  plantsToTransplant: string[];
  plantsToHarvest: string[];
}

export interface GardenPlan {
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
  careSchedule?: {
    watering: { frequency: string; amount: string; tips: string[] };
    fertilizing: { schedule: string; recommendations: string[] };
    maintenance: string[];
  };
  pollinatorPlants?: { name: string; benefit: string; bloomSeason: string }[];
  pestDeterrents?: { plant: string; deters: string; placement: string }[];
  budgetBreakdown?: { totalEstimated: number; categories: { name: string; amount: number }[] };
  beginnerTips?: string[];
}

/** Who the plan is for. Shown in headers and used to size the demo. */
export interface DemoProfile {
  firstName: string;
  location: string;
  zone: string;
  space: string;
  budget: number;
  hoursPerWeek: string;
  experience: string;
  ownedTools: string[];
}

/** Sources only appear on big decisions (the plan summary), never on every card. */
export interface PlanSource {
  label: string;
  url: string;
}

export interface DemoState {
  plan: GardenPlan;
  profile: DemoProfile;
  /** "sample" when the visitor skipped the intake, "live" when the AI built it. */
  origin: "sample" | "live";
  sources: PlanSource[];
}
