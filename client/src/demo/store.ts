import { SAMPLE_PLAN, SAMPLE_PROFILE, SAMPLE_SOURCES } from "./sample-plan";
import type { DemoProfile, DemoState, GardenPlan } from "./types";

// Everything the demo remembers lives in this browser's localStorage, so each
// expo computer or phone has its own copy and "Restart demo" wipes it.

const STATE_KEY = "gtDemoState";
export const LAYOUT_KEY = "gtDemoLayout";
export const TASKS_KEY = "gtDemoTasks";
const LEGACY_KEYS = ["gardenPlan", "gardenFormData"];

export function sampleState(): DemoState {
  return { plan: SAMPLE_PLAN, profile: SAMPLE_PROFILE, origin: "sample", sources: SAMPLE_SOURCES };
}

export function loadDemoState(): DemoState {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoState;
      if (parsed?.plan?.gardenOverview && Array.isArray(parsed.plan.recommendedPlants)) return parsed;
    }
  } catch {
    /* fall back to the sample */
  }
  return sampleState();
}

function clearProgress() {
  localStorage.removeItem(LAYOUT_KEY);
  localStorage.removeItem(TASKS_KEY);
}

export function startSampleDemo() {
  clearProgress();
  localStorage.setItem(STATE_KEY, JSON.stringify(sampleState()));
}

interface IntakeAnswers {
  location: string;
  gardenSpace: string;
  budget: string;
  timeAvailable: string;
  experienceLevel: string;
  ownedTools: string[];
}

export function startLiveDemo(plan: GardenPlan, answers: IntakeAnswers) {
  // Brand rule: no em dashes anywhere in the demo, including AI written text.
  plan = JSON.parse(JSON.stringify(plan).replace(/\s*\u2014\s*/g, ", "));
  const profile: DemoProfile = {
    firstName: "",
    location: answers.location,
    zone: "",
    space: `${Number(answers.gardenSpace).toLocaleString()} sq ft of growing space`,
    budget: Number(answers.budget),
    hoursPerWeek: answers.timeAvailable,
    experience: answers.experienceLevel.replace(/^\w/, (c) => c.toUpperCase()),
    ownedTools: answers.ownedTools,
  };
  clearProgress();
  // The AI plan has no reviewed sources yet, so none are shown for it.
  localStorage.setItem(STATE_KEY, JSON.stringify({ plan, profile, origin: "live", sources: [] } satisfies DemoState));
}

/** "Restart demo": forget everything this visitor did. */
export function resetDemo() {
  localStorage.removeItem(STATE_KEY);
  clearProgress();
  LEGACY_KEYS.forEach((key) => localStorage.removeItem(key));
}

export function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJSON(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
}
