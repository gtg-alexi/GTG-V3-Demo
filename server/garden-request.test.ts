import assert from "node:assert/strict";
import test from "node:test";
import { gardenRequestSchema, gardenResourceInstructions } from "../shared/garden-request";

const request = {
  location: "Portland, Oregon",
  gardenSpace: "25",
  budget: "0",
  timeAvailable: "3",
  producePreferences: "Tomatoes, Basil",
  experienceLevel: "beginner",
};

test("accepts a zero-dollar budget and preserves inventory and dimensions", () => {
  const parsed = gardenRequestSchema.parse({
    ...request,
    ownedTools: ["Planter pots", "5 Gallon buckets"],
    existingTools: "Raised bed: 4 × 8 feet; depth: 1 foot",
  });
  assert.equal(parsed.budget, "0");
  assert.deepEqual(parsed.ownedTools, ["Planter pots", "5 Gallon buckets"]);
  assert.match(parsed.existingTools, /4 × 8/);
});

test("rejects empty, negative, and nonfinite budgets", () => {
  for (const budget of ["", " ", "-1", "Infinity", "NaN", "a lot"]) {
    assert.equal(gardenRequestSchema.safeParse({ ...request, budget }).success, false, budget);
  }
});

test("requires positive finite garden area and accepts fractional areas", () => {
  for (const gardenSpace of ["0", "-2", "", " ", "Infinity", "25+"]) {
    assert.equal(gardenRequestSchema.safeParse({ ...request, gardenSpace }).success, false, gardenSpace);
  }
  for (const gardenSpace of ["0.5", "25.5", "100.5", "1500"]) {
    assert.equal(gardenRequestSchema.safeParse({ ...request, gardenSpace }).success, true, gardenSpace);
  }
});

test("supports older requests without checked inventory", () => {
  assert.deepEqual(gardenRequestSchema.parse(request).ownedTools, []);
});

test("accepts household sizes from 1 to 9 and treats 10+ as an open-ended size", () => {
  for (const householdSize of ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10+"]) {
    assert.equal(gardenRequestSchema.parse({ ...request, householdSize }).householdSize, householdSize);
  }
  assert.equal(gardenRequestSchema.parse(request).householdSize, "1");
  for (const householdSize of ["0", "-1", "1.5", "10", "11", "", 5, null]) {
    assert.equal(gardenRequestSchema.safeParse({ ...request, householdSize }).success, false);
  }
});

test("zero-budget instructions override shopping counts and exclude owned items", () => {
  const instructions = gardenResourceInstructions("0", ["Planter pots", "5 Gallon buckets"]);
  assert.match(instructions, /ZERO-DOLLAR/);
  assert.match(instructions, /Do not recommend purchases/);
  assert.match(instructions, /Planter pots, 5 Gallon buckets/);
  assert.match(instructions, /not extra area/);
  assert.doesNotMatch(gardenResourceInstructions("200", []), /ZERO-DOLLAR/);
});
