import type { DemoProfile, GardenPlan, PlanSource } from "./types";

// The fixed sample garden used when an expo visitor skips the intake.
// Dates follow Rhode Island (zone 6b) guidance: last frost in early May, first frost in mid-October.

export const SAMPLE_PROFILE: DemoProfile = {
  firstName: "Sarah",
  location: "Providence, RI",
  zone: "6b",
  space: "One 4 × 8 ft raised bed, full sun",
  budget: 100,
  hoursPerWeek: "3 hours a week",
  experience: "Curious beginner",
  ownedTools: ["Hand trowel", "Garden gloves", "Watering can or hose"],
};

export const SAMPLE_SOURCES: PlanSource[] = [
  { label: "URI Cooperative Extension: Rhode Island planting calendar", url: "https://web.uri.edu/coopext/r03_-ri-planting-calendar-for-fruits-and-vegetables_factsheet/" },
  { label: "UMass Extension: Vegetable planting chart", url: "https://www.umass.edu/agriculture-food-environment/home-lawn-garden/fact-sheets/vegetable-planting-chart" },
  { label: "UMass Extension: Planning a vegetable garden", url: "https://www.umass.edu/agriculture-food-environment/home-lawn-garden/fact-sheets/planning-vegetable-garden" },
];

export const SAMPLE_PLAN: GardenPlan = {
  gardenOverview: {
    title: "Sarah's First Salsa & Salad Bed",
    summary:
      "One 4 × 8 ft raised bed in full sun can keep a household of two in salad greens all season, with tomatoes, peppers and basil for summer meals. Every crop here is beginner friendly for zone 6b, and the bed fits in about 3 hours a week. Tall tomatoes and sunflowers sit on the north edge so they never shade the lettuce and carrots.",
    feasibilityScore: 9,
    bestSeason: "May to October",
  },
  recommendedPlants: [
    { name: "Tomato", variety: "Sungold cherry", type: "vegetable", spacing: "1 plant per 2 sq ft, caged", sunNeeds: "full sun", waterNeeds: "medium", daysToHarvest: "57-65", notes: "Cherry tomatoes ripen early and forgive beginner mistakes. One cage keeps them tidy.", isHeirloom: false, isOrganic: true },
    { name: "Pepper", variety: "Carmen sweet Italian", type: "vegetable", spacing: "1 plant per sq ft", sunNeeds: "full sun", waterNeeds: "medium", daysToHarvest: "60-80", notes: "Ripens reliably in a New England summer, sweeter than a bell pepper.", isHeirloom: false, isOrganic: true },
    { name: "Basil", variety: "Genovese", type: "herb", spacing: "4 plants per sq ft", sunNeeds: "full sun", waterNeeds: "medium", daysToHarvest: "30-60", notes: "Grows happily beside tomatoes; pinch the tips weekly for bushy plants.", isHeirloom: true, isOrganic: true },
    { name: "Lettuce", variety: "Buttercrunch", type: "vegetable", spacing: "4 plants per sq ft", sunNeeds: "full sun", waterNeeds: "medium", daysToHarvest: "45-55", notes: "Sow a little every 2-3 weeks for steady salads from late May.", isHeirloom: true, isOrganic: true },
    { name: "Carrot", variety: "Danvers half long", type: "vegetable", spacing: "16 plants per sq ft", sunNeeds: "full sun", waterNeeds: "medium", daysToHarvest: "70-75", notes: "A shorter carrot that does well in raised-bed soil. Fun to pull with kids.", isHeirloom: true, isOrganic: true },
    { name: "Sunflower", variety: "Lemon Queen", type: "pollinator", spacing: "1 plant per sq ft", sunNeeds: "full sun", waterNeeds: "low", daysToHarvest: "70-80", notes: "Draws bees that pollinate your tomatoes and peppers, and the birds love the seeds.", isHeirloom: true, isOrganic: true },
  ],
  setupInstructions: [
    { step: 1, title: "Start tomato and pepper seeds indoors", description: "Sow seeds in small pots on a sunny windowsill or under a shop light.", estimatedTime: "30 minutes", tips: "Peppers are slow to sprout, so give them a warm spot." },
    { step: 2, title: "Fill the bed with soil and compost", description: "Mix raised bed soil with 2 bags of compost and rake it level.", estimatedTime: "1 hour", tips: "Lay cardboard on the grass first to smother weeds for free." },
    { step: 3, title: "Direct sow lettuce and carrots", description: "Sow along the south edge of the bed, keeping the seed bed moist until it sprouts.", estimatedTime: "30 minutes", tips: "Carrot seed is tiny. Mix it with a pinch of sand to spread it evenly." },
    { step: 4, title: "Harden off and transplant seedlings", description: "Set seedlings outside a little longer each day for a week, then plant after the last frost.", estimatedTime: "45 minutes", tips: "Plant tomatoes deep; they grow roots along the buried stem." },
    { step: 5, title: "Mulch and set up watering", description: "Spread straw mulch around the plants and water deeply twice a week.", estimatedTime: "30 minutes", tips: "Water the soil, not the leaves, to keep diseases away." },
  ],
  shoppingList: [
    { category: "seeds", item: "Seed packets: basil, lettuce, carrot, sunflower", quantity: "4 packets", estimatedCost: 14, priority: "essential", notes: "One packet of each lasts more than a season." },
    { category: "seeds", item: "Tomato and pepper seedlings", quantity: "1 tomato, 2 peppers", estimatedCost: 12, priority: "essential", notes: "Buying starts skips the indoor seed step." },
    { category: "soil", item: "Raised bed soil mix", quantity: "4 bags (1.5 cu ft)", estimatedCost: 36, priority: "essential", notes: "Enough to top up a 4 × 8 bed that already has some soil." },
    { category: "amendments", item: "Compost", quantity: "2 bags", estimatedCost: 12, priority: "essential", notes: "Feeds the soil for the whole season." },
    { category: "tools", item: "Tomato cage", quantity: "1", estimatedCost: 6, priority: "recommended", notes: "Keeps the cherry tomato upright." },
    { category: "other", item: "Straw mulch", quantity: "1 bale", estimatedCost: 9, priority: "recommended", notes: "Holds moisture and blocks weeds." },
    { category: "other", item: "Cardboard weed barrier", quantity: "Reused boxes", estimatedCost: 0, priority: "optional", notes: "Free: flatten delivery boxes." },
  ],
  plantingCalendar: [
    { month: "March", activities: ["Start peppers indoors"], plantsToStart: ["Pepper"], plantsToTransplant: [], plantsToHarvest: [] },
    { month: "April", activities: ["Start tomatoes and basil indoors", "Direct sow lettuce and carrots late in the month"], plantsToStart: ["Tomato", "Basil", "Lettuce", "Carrot"], plantsToTransplant: [], plantsToHarvest: [] },
    { month: "May", activities: ["Harden off seedlings", "Transplant after the last frost", "Sow sunflowers"], plantsToStart: ["Sunflower", "Lettuce"], plantsToTransplant: ["Tomato", "Pepper", "Basil"], plantsToHarvest: [] },
    { month: "June", activities: ["Mulch the bed", "Sow more lettuce", "Pick the first salad greens"], plantsToStart: ["Lettuce"], plantsToTransplant: [], plantsToHarvest: ["Lettuce", "Basil"] },
    { month: "July", activities: ["Water deeply twice a week", "Pinch basil flowers"], plantsToStart: [], plantsToTransplant: [], plantsToHarvest: ["Tomato", "Basil", "Carrot", "Lettuce"] },
    { month: "August", activities: ["Harvest often to keep plants producing", "Sow a fall lettuce crop"], plantsToStart: ["Lettuce"], plantsToTransplant: [], plantsToHarvest: ["Tomato", "Pepper", "Basil", "Carrot", "Sunflower"] },
    { month: "September", activities: ["Save sunflower seeds for the birds"], plantsToStart: [], plantsToTransplant: [], plantsToHarvest: ["Tomato", "Pepper", "Lettuce", "Carrot", "Sunflower"] },
    { month: "October", activities: ["Last harvest before frost", "Pull spent plants and add compost"], plantsToStart: [], plantsToTransplant: [], plantsToHarvest: ["Lettuce", "Carrot", "Pepper"] },
  ],
  budgetBreakdown: { totalEstimated: 89, categories: [] },
};
