// Crop catalog for the demo: artwork, size and companion data.
// Plan names (from the sample or the AI) are matched to a catalog entry by keyword.

export interface Crop {
  id: string;
  label: string;
  /** Pixel icon from the Little Garden Market sprite set. */
  sprite: string;
  /** Small sprite that can sit in the garden buddy's bed, if one exists. */
  buddySprite?: { src: string; w: number; h: number };
  /** Tall crops belong on the north (back) side so they don't shade others. */
  tall?: boolean;
  /** Needs a large pot (5 gallons or more) when grown in a container. */
  large?: boolean;
  good: string[];
  avoid: string[];
  keywords: string[];
}

const market = (file: string) => `/green-thumb-sprites/assets/crops/svg/${file}.svg`;
const buddy = (file: string, w: number, h: number) => ({ src: `/garden-buddy/plants/${file}.png`, w, h });

export const CROPS: Crop[] = [
  { id: "tomato", label: "Tomato", sprite: market("tomatoes"), buddySprite: buddy("tomato", 15, 16), tall: true, large: true,
    good: ["basil", "marigold", "carrot", "onion", "lettuce"], avoid: ["potato", "corn", "kale", "broccoli"], keywords: ["tomato"] },
  { id: "pepper", label: "Pepper", sprite: market("peppers"), buddySprite: buddy("pepper", 13, 11), large: true,
    good: ["basil", "onion", "carrot", "marigold"], avoid: ["bean"], keywords: ["pepper"] },
  { id: "basil", label: "Basil", sprite: market("basil"), buddySprite: buddy("basil", 13, 8),
    good: ["tomato", "pepper"], avoid: [], keywords: ["basil"] },
  { id: "lettuce", label: "Lettuce", sprite: market("lettuce"), buddySprite: buddy("lettuce", 15, 7),
    good: ["carrot", "radish", "onion"], avoid: [], keywords: ["lettuce", "salad", "mesclun"] },
  { id: "carrot", label: "Carrot", sprite: market("carrots"), buddySprite: buddy("carrot", 11, 10),
    good: ["lettuce", "onion", "tomato", "radish", "pea"], avoid: [], keywords: ["carrot"] },
  { id: "sunflower", label: "Sunflower", sprite: market("sunflowers"), buddySprite: buddy("sunflower", 13, 19), tall: true, large: true,
    good: ["cucumber", "squash"], avoid: ["potato", "bean"], keywords: ["sunflower"] },
  { id: "marigold", label: "Marigold", sprite: market("marigolds"),
    good: ["tomato", "pepper", "squash", "cucumber"], avoid: [], keywords: ["marigold"] },
  { id: "onion", label: "Onion", sprite: market("onions"),
    good: ["carrot", "lettuce", "tomato", "pepper"], avoid: ["bean", "pea"], keywords: ["onion", "scallion", "shallot"] },
  { id: "garlic", label: "Garlic", sprite: market("garlic"),
    good: ["tomato", "carrot", "lettuce"], avoid: ["bean", "pea"], keywords: ["garlic"] },
  { id: "cucumber", label: "Cucumber", sprite: market("cucumbers"), tall: true, large: true,
    good: ["bean", "pea", "sunflower", "lettuce"], avoid: ["potato"], keywords: ["cucumber"] },
  { id: "squash", label: "Squash", sprite: market("zucchini"), large: true,
    good: ["corn", "bean", "marigold"], avoid: ["potato"], keywords: ["zucchini", "squash", "pumpkin"] },
  { id: "bean", label: "Green beans", sprite: market("green-beans"),
    good: ["corn", "carrot", "cucumber", "squash"], avoid: ["onion", "garlic", "pepper"], keywords: ["bean"] },
  { id: "pea", label: "Peas", sprite: market("peas"), tall: true,
    good: ["carrot", "radish", "cucumber"], avoid: ["onion", "garlic"], keywords: ["pea"] },
  { id: "radish", label: "Radish", sprite: market("radishes"),
    good: ["lettuce", "carrot", "pea"], avoid: [], keywords: ["radish"] },
  { id: "kale", label: "Kale", sprite: market("kale"),
    good: ["onion", "beet"], avoid: ["tomato", "strawberry"], keywords: ["kale", "collard", "cabbage"] },
  { id: "chard", label: "Swiss chard", sprite: market("swiss-chard"),
    good: ["onion", "lettuce", "bean"], avoid: [], keywords: ["chard"] },
  { id: "broccoli", label: "Broccoli", sprite: market("broccoli"),
    good: ["onion", "beet"], avoid: ["tomato", "strawberry"], keywords: ["broccoli", "cauliflower"] },
  { id: "spinach", label: "Spinach", sprite: market("spinach"),
    good: ["pea", "radish"], avoid: [], keywords: ["spinach", "arugula"] },
  { id: "beet", label: "Beets", sprite: market("beets"),
    good: ["onion", "lettuce", "kale"], avoid: ["bean"], keywords: ["beet"] },
  { id: "potato", label: "Potato", sprite: market("potatoes"), large: true,
    good: ["bean"], avoid: ["tomato", "sunflower", "cucumber", "squash"], keywords: ["potato"] },
  { id: "corn", label: "Corn", sprite: market("corn"), tall: true, large: true,
    good: ["bean", "squash"], avoid: ["tomato"], keywords: ["corn"] },
  { id: "strawberry", label: "Strawberry", sprite: market("strawberries"),
    good: ["lettuce", "spinach", "onion"], avoid: ["kale", "broccoli"], keywords: ["strawberr"] },
  { id: "eggplant", label: "Eggplant", sprite: market("eggplant"), large: true,
    good: ["bean", "pepper"], avoid: [], keywords: ["eggplant"] },
  { id: "jalapeno", label: "Jalapeño", sprite: market("jalapeno"), large: true,
    good: ["basil", "onion", "carrot", "marigold"], avoid: ["bean"], keywords: ["jalapeno", "jalapeño"] },
  { id: "sweet-potato", label: "Sweet potato", sprite: market("sweet-potato"), large: true,
    good: ["bean", "thyme"], avoid: ["squash"], keywords: ["sweet potato"] },
  { id: "brussels-sprouts", label: "Brussels sprouts", sprite: market("brussels-sprouts"), tall: true, large: true,
    good: ["onion", "beet", "rosemary"], avoid: ["tomato", "strawberry"], keywords: ["brussels sprout", "brussel sprout"] },
  { id: "turnip", label: "Turnips", sprite: market("turnips"),
    good: ["pea", "lettuce"], avoid: ["potato"], keywords: ["turnip"] },
  { id: "rosemary", label: "Rosemary", sprite: market("rosemary"),
    good: ["carrot", "bean", "brussels-sprouts", "kale"], avoid: [], keywords: ["rosemary"] },
  { id: "herbs", label: "Herbs", sprite: market("thyme"),
    good: ["tomato", "pepper"], avoid: [], keywords: ["thyme", "chive", "mint", "parsley", "cilantro", "dill", "oregano", "sage", "lavender"] },
  { id: "nasturtium", label: "Nasturtium", sprite: market("nasturtiums"),
    good: ["squash", "cucumber", "bean"], avoid: [], keywords: ["nasturtium", "zinnia", "cosmos", "flower"] },
];

const BY_ID = new Map(CROPS.map((crop) => [crop.id, crop]));

export function cropById(id: string): Crop | undefined {
  return BY_ID.get(id);
}

/** Match a plan's plant name (e.g. "Cherry tomato") to a catalog crop. */
export function matchCrop(name: string): Crop | undefined {
  const lower = name.toLowerCase();
  // "Sweet pea" should match pea, but "pepper" must not match pea, so check longer keywords first.
  const candidates = CROPS.flatMap((crop) => crop.keywords.map((keyword) => ({ crop, keyword })))
    .sort((a, b) => b.keyword.length - a.keyword.length);
  for (const { crop, keyword } of candidates) {
    if (keyword === "pea" ? /\bpeas?\b/.test(lower) : lower.includes(keyword)) return crop;
  }
  return undefined;
}

/** Unique catalog crops for a plan, in plan order. */
export function cropsForPlan(plantNames: string[]): Crop[] {
  const seen = new Set<string>();
  const result: Crop[] = [];
  for (const name of plantNames) {
    const crop = matchCrop(name);
    if (crop && !seen.has(crop.id)) {
      seen.add(crop.id);
      result.push(crop);
    }
  }
  return result;
}

export function companionRelation(a: string, b: string): "good" | "avoid" | null {
  const ca = BY_ID.get(a), cb = BY_ID.get(b);
  if (!ca || !cb || a === b) return null;
  if (ca.avoid.includes(b) || cb.avoid.includes(a)) return "avoid";
  if (ca.good.includes(b) || cb.good.includes(a)) return "good";
  return null;
}
