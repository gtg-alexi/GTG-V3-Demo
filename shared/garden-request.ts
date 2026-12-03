import { z } from "zod";

const numericText = (minimum: number, exclusive = false) =>
  z.string().trim().min(1).refine(
    (value) => Number.isFinite(Number(value)) &&
      (exclusive ? Number(value) > minimum : Number(value) >= minimum),
    exclusive ? "Enter an area greater than zero" : "Enter a nonnegative budget",
  );

export const householdSizeSchema = z.enum(["1", "2", "3", "4", "5", "6", "7", "8", "9", "10+"]);

export const gardenRequestSchema = z.object({
  location: z.string().trim().min(2).max(300),
  gardenSpace: numericText(0, true),
  budget: numericText(0),
  householdSize: householdSizeSchema.optional().default("1"),
  timeAvailable: z.string().trim().min(1).max(100),
  producePreferences: z.string().trim().min(3).max(5000),
  experienceLevel: z.string().trim().min(1).max(100),
  existingTools: z.string().max(10000).optional().default(""),
  ownedTools: z.array(z.string().trim().min(1).max(150)).max(100).optional().default([]),
  additionalNotes: z.string().max(10000).optional().default(""),
});

export function gardenResourceInstructions(budget: string, ownedTools: string[]) {
  return `Resource constraints (these override suggested shopping-list counts):
- Total new spending must not exceed $${Number(budget)}.
${Number(budget) === 0
    ? "- This is a ZERO-DOLLAR garden. Only use owned, reused, donated, swapped, or freely available materials and seeds. Do not recommend purchases. Every shopping-list cost and budget total must be 0; explain how to obtain missing essentials for free, and be honest if planting must wait."
    : "- Prioritize essentials within the budget; do not inflate the list to reach an item count."}
- Do not add tools or containers the user already owns to the shopping list, including synonymous names.
- Checked inventory: ${ownedTools.length ? ownedTools.join(", ") : "None checked; also consult the existing setup description."}
- Use the dimensions of existing growing spaces in the layout and planting capacity. These are part of the available space, not extra area to add on top.
- Reuse existing planter pots and 5-gallon buckets when suitable, with food-safe materials and drainage guidance.`;
}
