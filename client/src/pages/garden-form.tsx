import { useRef, useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { MapPin, SquareStack, DollarSign, Clock, Leaf, Wrench, ChevronRight, ChevronLeft, Sprout, GraduationCap, Camera, Plus, Trash2, Ruler, Check } from "lucide-react";
import gtgLogo from "@assets/GTG_Text_Logo__1771974265275.png";
import loadingGif from "@assets/Loading_Icon_1771975273005.GIF?url";
import { apiRequest } from "@/lib/queryClient";
import { householdSizeSchema } from "@shared/garden-request";
import { ProducePicker } from "@/components/garden-planner/produce-picker";
import "@/components/garden-planner/garden-planner.css";

const formSchema = z.object({
  location: z.string().trim().min(2, "Please enter your city and state"),
  gardenSpace: z.string().refine((value) => Number.isFinite(Number(value)) && Number(value) > 0, "Enter a positive garden area in square feet"),
  budget: z.string().refine((value) => value.trim() !== "" && Number.isFinite(Number(value)) && Number(value) >= 0, "Enter a valid budget of $0 or more"),
  householdSize: householdSizeSchema,
  timeAvailable: z.string().min(1, "Please choose your weekly gardening time"),
  producePreferences: z.string().min(1, "Choose at least one thing you'd like to grow"),
  experienceLevel: z.string().min(1, "Choose your gardening experience"),
  existingTools: z.string().optional(),
  additionalNotes: z.string().optional(),
});
type FormData = z.infer<typeof formSchema>;

export const BED_TIERS = [
  { id: "small", title: "Small plot", range: "1–25 sq ft", example: "A few containers or a compact raised bed", className: "bed-small" },
  { id: "medium", title: "Medium plot", range: "Over 25–100 sq ft", example: "A roomy backyard bed or two", className: "bed-medium" },
  { id: "large", title: "Large plot", range: "Over 100 sq ft", example: "A generous kitchen garden", className: "bed-large" },
] as const;
export const WEEKLY_HOURS = [
  { value: "1", label: "1 hour", request: "1" },
  { value: "2", label: "2 hours", request: "2" },
  { value: "3", label: "3 hours", request: "3" },
  { value: "5", label: "5 hours", request: "5" },
  { value: "8", label: "8 hours", request: "8" },
  { value: "12", label: "12 hours", request: "12" },
  { value: "16", label: "16+ hours", request: "16+" },
] as const;
export const EXPERIENCE_STAGES = [
  { value: "curious beginner", label: "Curious beginner", detail: "Learning the basics, one plant at a time." },
  { value: "new grower", label: "New grower", detail: "A little experience, ready for a few more." },
  { value: "steady gardener", label: "Steady gardener", detail: "Comfortable with the everyday rhythm." },
  { value: "seasoned grower", label: "Seasoned grower", detail: "Confident juggling crops and seasons." },
  { value: "expert gardener", label: "Expert gardener", detail: "Years of know-how and experiments." },
] as const;

const STEPS = [
  { id: 1, title: "Your Location", subtitle: "Start with the growing climate around you.", icon: <MapPin className="w-5 h-5" /> },
  { id: 2, title: "Space & Budget", subtitle: "A little or a lot, we'll make it work.", icon: <SquareStack className="w-5 h-5" /> },
  { id: 3, title: "Your Schedule", subtitle: "A realistic rhythm makes a happy garden.", icon: <Clock className="w-5 h-5" /> },
  { id: 4, title: "What to Grow", subtitle: "Pick the things you'd be delighted to harvest.", icon: <Leaf className="w-5 h-5" /> },
  { id: 5, title: "Experience Level", subtitle: "We'll meet you at your stage of the journey.", icon: <GraduationCap className="w-5 h-5" /> },
  { id: 6, title: "Your Setup", subtitle: "Tell us what you already have on hand.", icon: <Wrench className="w-5 h-5" /> },
];
const OWNED_TOOL_OPTIONS = ["Hand trowel", "Garden gloves", "Watering can or hose", "Pruners", "Shovel", "Rake", "Planter pots", "5 Gallon buckets", "Raised bed frame", "Compost bin"];
type Space = { id: number; type: string; name: string; length: string; width: string; depth: string };

export function bedTierForArea(area: number): string | null {
  if (!Number.isFinite(area) || area < 1) return null;
  if (area <= 25) return "small";
  if (area <= 100) return "medium";
  return "large";
}

function GrowingPlant({ stage }: { stage: number }) {
  const height = 10 + stage * 8;
  const stemTop = 54 - height;
  return (
    <svg viewBox="0 0 120 104" className="gt-growth-art" role="img" aria-label={`${EXPERIENCE_STAGES[stage].label} plant illustration`}>
      <path d="M15 84h90v7H15zM22 91h76v6H22z" fill="#9d7146" />
      <path d={`M60 82V${stemTop + 15}`} stroke="#4d7950" strokeWidth="5" strokeLinecap="square" />
      {stage >= 1 && <path d={`M58 ${stemTop + 28}l-17-10-4 5 20 12`} fill="#75a264" />}
      {stage >= 2 && <path d={`M62 ${stemTop + 35}l19-12 4 5-21 14`} fill="#7da96b" />}
      {stage >= 3 && <path d={`M60 ${stemTop + 17}l-12-8-4 4 16 12`} fill="#659457" />}
      {stage >= 4 && <path d={`M60 ${stemTop + 18}v-9`} stroke="#4d7950" strokeWidth="4" />}
      {stage === 0 ? <path d="M55 79h10v7H55z" fill="#d7b65b" /> : <path d={`M45 ${stemTop + 13}q7-9 15 0q-8 9-15 0m16 8q8-9 16-1q-8 10-16 1`} fill="#79a166" />}
      {stage === 4 && <g transform={`translate(60 ${stemTop + 16})`}>
        <path d="M-4-12h8v8h-8zm-12-4h8v8h-8zm24 0h8v8h-8zm-12-12h8v8h-8zm-12 9h8v8h-8zm24 0h8v8h-8z" fill="#c94d52" />
        <path d="M-4-12h8v8h-8zm-12-4h8v8h-8zm24 0h8v8h-8zm-12-12h8v8h-8z" fill="#df6660" />
        <path d="M-3-15h6v7h-6z" fill="#e6c067" />
      </g>}
      <path d="M34 84h52" stroke="#76543c" strokeWidth="2" />
    </svg>
  );
}

function spaceArea(space: Space) {
  const length = Number(space.length), width = Number(space.width);
  return Number.isFinite(length) && Number.isFinite(width) && length > 0 && width > 0 ? length * width : 0;
}

export default function GardenForm() {
  const [, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState(1);
  const advancingStep = useRef(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatingMessage, setGeneratingMessage] = useState("");
  const [generationError, setGenerationError] = useState("");
  const [setupError, setSetupError] = useState("");
  const [selectedPlants, setSelectedPlants] = useState<string[]>([]);
  const [additionalPlants, setAdditionalPlants] = useState("");
  const [bedTier, setBedTier] = useState<string>("small");
  const [ownedTools, setOwnedTools] = useState<string[]>([]);
  const [spaces, setSpaces] = useState<Space[]>([]);
  const [nextSpaceId, setNextSpaceId] = useState(1);
  const [experienceStage, setExperienceStage] = useState(0);
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: { location: "", gardenSpace: "", budget: "", householdSize: "1", timeAvailable: "1", producePreferences: "", experienceLevel: EXPERIENCE_STAGES[0].value, existingTools: "", additionalNotes: "" },
  });

  const chosenExperience = EXPERIENCE_STAGES[experienceStage];
  const setStage = (value: number) => {
    const next = Math.max(0, Math.min(EXPERIENCE_STAGES.length - 1, value));
    setExperienceStage(next);
    form.setValue("experienceLevel", EXPERIENCE_STAGES[next].value, { shouldValidate: true });
  };
  const setSelected = (plants: string[]) => {
    setSelectedPlants(plants);
    form.setValue("producePreferences", [...plants, ...(additionalPlants.trim() ? [additionalPlants.trim()] : [])].join(", "), { shouldValidate: true });
  };
  const changeAdditionalPlants = (value: string) => {
    setAdditionalPlants(value);
    form.setValue("producePreferences", [...selectedPlants, ...(value.trim() ? [value.trim()] : [])].join(", "), { shouldValidate: true });
  };
  const toggleTool = (tool: string) => setOwnedTools((current) => current.includes(tool) ? current.filter((value) => value !== tool) : [...current, tool]);
  const updateSpace = (id: number, key: keyof Space, value: string) => setSpaces((current) => current.map((space) => space.id === id ? { ...space, [key]: value } : space));
  const addSpace = () => {
    setSpaces((current) => [...current, { id: nextSpaceId, type: "Raised bed", name: "", length: "", width: "", depth: "" }]);
    setNextSpaceId((id) => id + 1);
  };
  const toggleTier = (tier: string) => {
    if (tier === bedTier) return;
    setBedTier(tier);
    form.setValue("gardenSpace", "", { shouldValidate: false, shouldDirty: true });
    form.clearErrors("gardenSpace");
  };

  const validateStep = async (step: number) => {
    const fields: Record<number, (keyof FormData)[]> = { 1: ["location"], 2: ["gardenSpace", "householdSize", "budget"], 3: ["timeAvailable"], 4: ["producePreferences"], 5: ["experienceLevel"], 6: [] };
    const valid = await form.trigger(fields[step] || []);
    if (!valid) return false;
    if (step === 2) {
      const area = Number(form.getValues("gardenSpace"));
      if (bedTierForArea(area) !== bedTier) {
        form.setError("gardenSpace", { type: "validate", message: `This area does not fit the ${bedTier} plot. Choose the matching bed size or enter an area in its range.` });
        return false;
      }
    }
    if (step === 6) {
      for (const space of spaces) {
        if (!space.name.trim() || !Number.isFinite(Number(space.length)) || Number(space.length) <= 0 || !Number.isFinite(Number(space.width)) || Number(space.width) <= 0) {
          setSetupError("Give each growing space a name and positive length and width, or remove it.");
          return false;
        }
        if (space.depth.trim() && (!Number.isFinite(Number(space.depth)) || Number(space.depth) <= 0)) {
          setSetupError("Optional depth must be a positive number, or leave it blank.");
          return false;
        }
      }
    }
    setSetupError("");
    return true;
  };
  const handleNext = async () => {
    if (advancingStep.current || currentStep >= STEPS.length) return;
    advancingStep.current = true;
    try {
      if (await validateStep(currentStep)) setCurrentStep(currentStep + 1);
    } finally {
      advancingStep.current = false;
    }
  };

  const generatingMessages = ["Reading your local growing conditions...", "Finding crops that fit your space...", "Laying out a gentle planting rhythm...", "Gathering practical supplies and care notes...", "Checking the plan against your budget...", "Putting the finishing touches on your garden plan..."];
  const onSubmit = async (data: FormData) => {
    if (currentStep !== 6) return;
    if (!(await validateStep(6))) return;
    setGenerationError("");
    setIsGenerating(true);
    let msgIndex = 0;
    setGeneratingMessage(generatingMessages[0]);
    const interval = window.setInterval(() => {
      msgIndex = (msgIndex + 1) % generatingMessages.length;
      setGeneratingMessage(generatingMessages[msgIndex]);
    }, 2500);
    const describedSpaces = spaces.map((space) => {
      const area = spaceArea(space);
      return `${space.type}: ${space.name.trim()}, ${space.length} ft × ${space.width} ft (${area.toLocaleString(undefined, { maximumFractionDigits: 2 })} sq ft)${space.depth.trim() ? `, ${space.depth} ft deep` : ""}`;
    });
    const ownedDescription = [
      ownedTools.length ? `Tools and supplies already owned: ${ownedTools.join(", ")}` : "",
      describedSpaces.length ? `Existing growing spaces:\n- ${describedSpaces.join("\n- ")}` : "",
      data.existingTools?.trim() ? `Other tools or setup notes: ${data.existingTools.trim()}` : "",
    ].filter(Boolean).join("\n\n");
    const requestData = {
      location: data.location.trim(),
      gardenSpace: data.gardenSpace,
      householdSize: data.householdSize,
      budget: data.budget,
      timeAvailable: WEEKLY_HOURS.find((item) => item.value === data.timeAvailable)?.request ?? data.timeAvailable,
      producePreferences: data.producePreferences,
      experienceLevel: data.experienceLevel,
      existingTools: ownedDescription,
      ownedTools,
      additionalNotes: data.additionalNotes || "",
    };
    try {
      const response = await apiRequest("POST", "/api/generate-garden-plan", requestData);
      const result = await response.json();
      if (!result?.plan) throw new Error("The garden plan response was incomplete. Please try again.");
      clearInterval(interval);
      localStorage.setItem("gardenPlan", JSON.stringify(result.plan));
      localStorage.setItem("gardenFormData", JSON.stringify({ ...requestData, existingTools: ownedDescription }));
      setLocation("/results");
    } catch (error) {
      clearInterval(interval);
      setIsGenerating(false);
      setGenerationError(error instanceof Error ? error.message : "We couldn't create your garden plan. Please try again.");
    }
  };

  if (isGenerating) return (
    <div className="min-h-[100dvh] bg-background flex flex-col items-center justify-center px-6">
      <div className="text-center max-w-md">
        <div className="mb-6 flex items-center justify-center"><img src={loadingGif} alt="" className="w-36 h-36 object-contain" style={{ mixBlendMode: "multiply" }} /></div>
        <h2 className="text-2xl font-bold mb-3" style={{ fontFamily: "Candara, Georgia, serif" }}>Growing your garden plan</h2>
        <p className="text-muted-foreground text-sm mb-8" aria-live="polite">{generatingMessage}</p>
        <div className="space-y-2">{generatingMessages.slice(0, 4).map((message, index) => <div key={message} className="flex items-center gap-3 text-sm text-muted-foreground"><span className="w-4 h-4 rounded-full bg-primary/20 flex items-center justify-center"><span className="w-2 h-2 rounded-full bg-primary animate-pulse" style={{ animationDelay: `${index * .3}s` }} /></span>{message.replace("...", "")}</div>)}</div>
      </div>
    </div>
  );

  const errorFor = (field: keyof FormData) => form.formState.errors[field]?.message;
  return (
    <div className="gt-planner-page min-h-[100dvh] bg-background flex flex-col">
      <header className="w-full px-5 sm:px-8 py-3 flex items-center justify-between border-b border-border bg-card">
        <button onClick={() => setLocation("/")} aria-label="Return to Green Thumb Gardening home" data-testid="button-logo-back"><img src={gtgLogo} alt="Green Thumb Gardening" className="h-10 object-contain" /></button>
        <span className="text-xs sm:text-sm text-muted-foreground font-semibold">A garden, one good choice at a time <span className="hidden sm:inline">· Step {currentStep} of 6</span></span>
      </header>
      <main className="flex-1 flex flex-col items-center px-4 sm:px-6 py-7 sm:py-10">
        <div className={`gt-form-shell w-full ${currentStep === 4 ? "gt-form-wide" : "max-w-2xl"}`}>
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2"><p className="gt-form-eyebrow">YOUR GARDEN, YOUR WAY</p><span className="text-xs font-semibold text-muted-foreground">Step {currentStep} / 6</span></div>
            <Progress value={(currentStep / STEPS.length) * 100} className="h-2 mb-3" />
            <div className="flex gap-1.5 sm:gap-2 flex-wrap">
              {STEPS.map((step) => <div key={step.id} className={`gt-step-chip ${step.id === currentStep ? "current" : step.id < currentStep ? "complete" : ""}`} aria-current={step.id === currentStep ? "step" : undefined} data-testid={`step-indicator-${step.id}`}><span className="gt-step-number">{step.id < currentStep ? <Check size={12} /> : step.id}</span><span className="hidden sm:inline">{step.title}</span></div>)}
            </div>
          </div>
          <section className="gt-form-card bg-card border border-card-border rounded-xl p-5 sm:p-8">
            <div className="mb-6">
              <div className="flex items-center gap-3 mb-1">
                <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center">{STEPS[currentStep - 1].icon}</div>
                <div><h1 className="text-xl sm:text-2xl font-bold" style={{ fontFamily: "Candara, Georgia, serif" }} data-testid="text-step-title">{STEPS[currentStep - 1].title}</h1><p className="text-sm text-muted-foreground">{STEPS[currentStep - 1].subtitle}</p></div>
              </div>
            </div>
            <form onSubmit={(event) => event.preventDefault()} className="space-y-5">
              {currentStep === 1 && <div className="gt-step-content space-y-5">
                <div><Label htmlFor="location" className="text-sm font-semibold mb-2 block">City & state / region</Label><div className="relative"><MapPin className="absolute left-3 top-3 h-4 w-4 text-primary" /><Input id="location" className="pl-9" placeholder="e.g., Austin, Texas" {...form.register("location")} data-testid="input-location" /></div>{errorFor("location") && <p className="text-destructive text-xs mt-1">{errorFor("location")}</p>}<p className="text-xs text-muted-foreground mt-2">Your local climate helps us recommend the right planting windows and frost dates.</p></div>
                <div className="gt-location-note"><Sprout size={20} /><span>We plan for real backyards, balconies and windowsills — wherever your patch of green lives.</span></div>
              </div>}

              {currentStep === 2 && <div className="gt-step-content space-y-6">
                <div>
                  <div className="flex justify-between items-end gap-2 mb-3"><Label className="text-sm font-semibold">How much growing space do you have?</Label><span className="text-[11px] text-muted-foreground">Square feet</span></div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {BED_TIERS.map((tier) => <div key={tier.id} className={`gt-bed-choice ${bedTier === tier.id ? "chosen" : ""}`}>
                      <div className="gt-bed-illustration">
                        <button type="button" onClick={() => toggleTier(tier.id)} className={`gt-bed-art ${tier.className}`} aria-label={`Choose ${tier.title}, ${tier.range}`} aria-pressed={bedTier === tier.id} data-testid={`button-bed-${tier.id}`}><span className="gt-bed-plant plant-a" /><span className="gt-bed-plant plant-b" /><span className="gt-bed-plant plant-c" /><span className="gt-bed-dirt" /></button>
                        <Input aria-label={`${tier.title} area in square feet`} className="gt-bed-inline-input" type="number" min="1" step="any" inputMode="decimal" placeholder="sq ft" value={bedTier === tier.id ? form.watch("gardenSpace") : ""} onFocus={() => { if (bedTier !== tier.id) toggleTier(tier.id); }} onChange={(event) => { if (bedTier !== tier.id) setBedTier(tier.id); form.setValue("gardenSpace", event.target.value, { shouldValidate: true, shouldDirty: true }); }} />
                      </div>
                      <button type="button" onClick={() => toggleTier(tier.id)} className="gt-bed-label-button"><span className="gt-bed-title">{tier.title}</span><span className="gt-bed-range">{tier.range}</span></button><span className="gt-bed-example">{tier.example}</span>
                    </div>)}
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-2">Type your area right inside the picture. Decimals are welcome — 25.5 sq ft is a medium plot.</p>
                  {errorFor("gardenSpace") && <p role="alert" className="text-destructive text-xs mt-1">{errorFor("gardenSpace")}</p>}
                  <div className="gt-coming-soon"><Camera size={18} /><span><b>Measure with a photo</b><small>Coming soon · enter your area above for now</small></span><span className="gt-coming-tag">SOON</span></div>
                </div>
                <div className="border-t border-border pt-5">
                  <div className="gt-slider-heading mb-3">
                    <div>
                      <Label htmlFor="household-size-slider" className="text-sm font-semibold">Household size</Label>
                      <p className="text-xs text-muted-foreground mt-1">How many people are you growing for?</p>
                    </div>
                    <output htmlFor="household-size-slider" className="gt-slider-value" aria-live="polite">
                      {form.watch("householdSize")} {form.watch("householdSize") === "1" ? "person" : "people"}
                    </output>
                  </div>
                  <input
                    id="household-size-slider"
                    className="gt-range"
                    type="range"
                    min="1"
                    max="10"
                    step="1"
                    value={form.watch("householdSize") === "10+" ? 10 : Number(form.watch("householdSize"))}
                    onChange={(event) => form.setValue("householdSize", householdSizeSchema.parse(Number(event.target.value) === 10 ? "10+" : event.target.value), { shouldValidate: true, shouldDirty: true })}
                    aria-valuetext={form.watch("householdSize") === "10+" ? "10 or more people" : `${form.watch("householdSize")} ${form.watch("householdSize") === "1" ? "person" : "people"}`}
                    data-testid="slider-household-size"
                  />
                  <div className="gt-range-ticks"><span>1 person</span><span>10+ people</span></div>
                  {errorFor("householdSize") && <p role="alert" className="text-destructive text-xs mt-1">{errorFor("householdSize")}</p>}
                </div>
                <div className="border-t border-border pt-5">
                  <Label htmlFor="budget" className="text-sm font-semibold mb-2 block"><DollarSign className="w-4 h-4 inline mr-1 text-primary" />Setup budget</Label>
                  <div className="relative"><span className="absolute left-3 top-2.5 text-muted-foreground">$</span><Input id="budget" type="number" min="0" step="any" inputMode="decimal" className="pl-8" placeholder="0" {...form.register("budget")} data-testid="input-budget" /></div>
                  {errorFor("budget") && <p role="alert" className="text-destructive text-xs mt-1">{errorFor("budget")}</p>}
                  <div className="flex flex-wrap gap-2 mt-2">{["0", "50", "100", "200", "500", "1000"].map((value) => <button key={value} type="button" onClick={() => form.setValue("budget", value, { shouldValidate: true, shouldDirty: true })} className={`gt-budget-preset ${form.watch("budget") === value ? "selected" : ""}`} data-testid={`button-budget-preset-${value}`}>{value === "0" ? "$0 · use what I have" : `$${value}`}</button>)}</div>
                  <p className="text-xs text-muted-foreground mt-2">A $0 budget is absolutely okay. We'll focus on free, reused and already-owned resources.</p>
                </div>
              </div>}

              {currentStep === 3 && <div className="gt-step-content space-y-5">
                <div className="gt-slider-heading"><div><Label htmlFor="time-slider" className="text-sm font-semibold">Time you can give your garden</Label><p className="text-xs text-muted-foreground mt-1">A little tending, often, goes a long way.</p></div><span className="gt-slider-value">{WEEKLY_HOURS.find((item) => item.value === form.watch("timeAvailable"))?.label ?? "Choose"}</span></div>
                <input id="time-slider" className="gt-range" type="range" min="0" max={WEEKLY_HOURS.length - 1} step="1" value={Math.max(0, WEEKLY_HOURS.findIndex((item) => item.value === form.watch("timeAvailable")))} onChange={(event) => form.setValue("timeAvailable", WEEKLY_HOURS[Number(event.target.value)].value, { shouldValidate: true, shouldDirty: true })} aria-valuetext={`${WEEKLY_HOURS.find((item) => item.value === form.watch("timeAvailable"))?.label ?? "1 hour"} per week`} data-testid="slider-time-available" />
                <div className="gt-range-ticks"><span>Gentle start</span><span>Full-on garden</span></div>
                <div className="gt-schedule-note"><Clock size={18} /><span>We'll tailor the planting mix and care rhythm to <b>{WEEKLY_HOURS.find((item) => item.value === form.watch("timeAvailable"))?.label || "your week"} per week</b>.</span></div>
                {errorFor("timeAvailable") && <p role="alert" className="text-destructive text-xs">{errorFor("timeAvailable")}</p>}
              </div>}

              {currentStep === 4 && <div className="gt-step-content">
                <ProducePicker selected={selectedPlants} onChange={setSelected} />
                <div className="mt-5"><Label htmlFor="additionalPlantsInput" className="text-sm font-semibold mb-1.5 block">Something else on your wish list? <span className="font-normal text-muted-foreground">Optional</span></Label><Textarea id="additionalPlantsInput" placeholder="A particular variety, or something unusual you'd love to try..." rows={2} value={additionalPlants} onChange={(event) => changeAdditionalPlants(event.target.value)} data-testid="textarea-produce-preferences" /></div>
                {errorFor("producePreferences") && <p role="alert" className="text-destructive text-xs mt-2">{errorFor("producePreferences")}</p>}
              </div>}

              {currentStep === 5 && <div className="gt-step-content space-y-5">
                <div className="gt-growth-card"><div className="gt-growth-copy"><span className="gt-growth-step">GROWING JOURNEY · {experienceStage + 1} OF 5</span><h2>{chosenExperience.label}</h2><p>{chosenExperience.detail}</p></div><GrowingPlant stage={experienceStage} /></div>
                <Label htmlFor="experience-slider" className="text-sm font-semibold">Where does your gardening story begin?</Label>
                <input id="experience-slider" className="gt-range gt-experience-range" type="range" min="0" max="4" step="1" value={experienceStage} onChange={(event) => setStage(Number(event.target.value))} aria-valuetext={chosenExperience.label} data-testid="slider-experience" />
                <div className="gt-experience-labels">{EXPERIENCE_STAGES.map((stage, index) => <button type="button" key={stage.value} onClick={() => setStage(index)} className={index === experienceStage ? "active" : ""} aria-pressed={index === experienceStage}>{index + 1}</button>)}</div>
                <p className="text-xs text-muted-foreground">No wrong answers. This simply helps us choose how much detail and which techniques to include.</p>
              </div>}

              {currentStep === 6 && <div className="gt-step-content space-y-6">
                <section>
                  <div className="flex items-center justify-between gap-3 mb-3"><div><h2 className="text-sm font-bold">Tools & supplies you already own</h2><p className="text-xs text-muted-foreground mt-1">We'll leave these off your shopping list.</p></div><span className="gt-small-count">{ownedTools.length} checked</span></div>
                  <div className="gt-tool-grid">{OWNED_TOOL_OPTIONS.map((tool) => <label className={`gt-tool-option ${ownedTools.includes(tool) ? "checked" : ""}`} key={tool}><input type="checkbox" checked={ownedTools.includes(tool)} onChange={() => toggleTool(tool)} /><span className="gt-custom-check"><Check size={12} /></span><span>{tool}</span></label>)}</div>
                </section>
                <section className="gt-spaces-section">
                  <div className="flex items-center justify-between gap-3"><div><h2 className="text-sm font-bold">Growing spaces you have</h2><p className="text-xs text-muted-foreground mt-1">Raised beds, containers, buckets — add each one.</p></div><Button type="button" variant="outline" size="sm" onClick={addSpace}><Plus className="w-4 h-4 mr-1" />Add space</Button></div>
                  {spaces.length === 0 ? <div className="gt-no-spaces"><Ruler size={17} /><span>No existing beds or containers? That's fine — we'll plan from scratch.</span></div> : <div className="space-y-3 mt-3">{spaces.map((space) => <div className="gt-space-card" key={space.id}>
                    <div className="gt-space-card-top"><select aria-label="Growing space type" value={space.type} onChange={(event) => updateSpace(space.id, "type", event.target.value)}><option>Raised bed</option><option>Container</option><option>Garden row</option><option>Greenhouse bed</option><option>Other</option></select><button type="button" onClick={() => setSpaces((current) => current.filter((item) => item.id !== space.id))} aria-label={`Remove growing space ${space.name || ""}`}><Trash2 size={15} /></button></div>
                    <Label className="sr-only" htmlFor={`space-name-${space.id}`}>Space name</Label><Input id={`space-name-${space.id}`} className="gt-space-name" placeholder="Name it, e.g. Patio bed" value={space.name} onChange={(event) => updateSpace(space.id, "name", event.target.value)} />
                    <div className="gt-dimension-grid"><label>Length (ft)<Input aria-label="Length in feet" type="number" min="0.01" step="any" value={space.length} placeholder="4" onChange={(event) => updateSpace(space.id, "length", event.target.value)} /></label><span className="gt-dimension-times">×</span><label>Width (ft)<Input aria-label="Width in feet" type="number" min="0.01" step="any" value={space.width} placeholder="8" onChange={(event) => updateSpace(space.id, "width", event.target.value)} /></label><label>Depth (ft) <small>optional</small><Input aria-label="Optional depth in feet" type="number" min="0.01" step="any" value={space.depth} placeholder="1" onChange={(event) => updateSpace(space.id, "depth", event.target.value)} /></label></div>
                    <p className="gt-area-result">{spaceArea(space) ? `${spaceArea(space).toLocaleString(undefined, { maximumFractionDigits: 2 })} sq ft of growing space` : "Add a positive length and width to calculate area"}</p>
                    {(!space.name.trim() || (space.length && Number(space.length) <= 0) || (space.width && Number(space.width) <= 0) || (space.depth && Number(space.depth) <= 0)) && <p className="text-destructive text-xs">Add a name and positive dimensions, or remove this space.</p>}
                  </div>)}</div>}
                  {setupError && <p role="alert" className="text-destructive text-xs mt-2">{setupError}</p>}
                </section>
                <div><Label htmlFor="existingTools" className="text-sm font-semibold mb-1.5 block">Other tools or setup notes <span className="font-normal text-muted-foreground">Optional</span></Label><Textarea id="existingTools" placeholder="Anything else you have: compost, a sunny shelf, irrigation..." rows={2} {...form.register("existingTools")} data-testid="textarea-existing-tools" /></div>
                <div><Label htmlFor="additionalNotes" className="text-sm font-semibold mb-1.5 block">Anything else we should know? <span className="font-normal text-muted-foreground">Optional</span></Label><Textarea id="additionalNotes" placeholder="Deer in the yard, organic methods, growing for your neighbors..." rows={2} {...form.register("additionalNotes")} data-testid="textarea-additional-notes" /></div>
                <div className="gt-ready-note"><Sprout size={21} /><div><b>Ready to grow a plan.</b><p>Your choices will shape a practical garden guide with crops, timing, care and a considered shopping list.</p></div></div>
                {generationError && <div className="gt-generation-error" role="alert"><b>We couldn't grow that plan just yet.</b><p>{generationError}</p><button type="button" onClick={() => setGenerationError("")}>Dismiss</button></div>}
              </div>}

              <div className="flex gap-3 pt-3">
                {currentStep > 1 && <Button type="button" variant="outline" onClick={() => setCurrentStep((step) => step - 1)} className="flex-1" data-testid="button-back"><ChevronLeft className="w-4 h-4 mr-1" />Back</Button>}
                {currentStep < STEPS.length ? <Button key="continue" type="button" onClick={handleNext} className="flex-1" data-testid="button-next">Continue<ChevronRight className="w-4 h-4 ml-1" /></Button> : <Button key="generate" type="button" onClick={form.handleSubmit(onSubmit)} className="flex-1" data-testid="button-generate-plan"><Sprout className="w-4 h-4 mr-2" />Generate my garden plan</Button>}
              </div>
            </form>
          </section>
        </div>
      </main>
    </div>
  );
}
