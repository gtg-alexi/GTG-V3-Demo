import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MapPin, SquareStack, DollarSign, Clock, Leaf, Wrench, ChevronRight, ChevronLeft, Sprout, Loader2, GraduationCap, Check } from "lucide-react";
import gtgLogo from "@assets/GTG_Text_Logo__1771974265275.png";
import leafIcon from "@assets/leafgt2_1771974265277.png";
import { apiRequest } from "@/lib/queryClient";

const formSchema = z.object({
  location: z.string().min(2, "Please enter your city and state"),
  gardenSpace: z.string().min(1, "Please enter your available space"),
  budget: z.string().min(1, "Please enter your budget"),
  timeAvailable: z.string().min(1, "Please select time available"),
  producePreferences: z.string().min(3, "Please describe what you'd like to grow"),
  experienceLevel: z.string().min(1, "Please select your experience level"),
  existingTools: z.string().optional(),
  additionalNotes: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

const STEPS = [
  { id: 1, title: "Your Location", subtitle: "Where will you be gardening?", icon: <MapPin className="w-5 h-5" /> },
  { id: 2, title: "Space & Budget", subtitle: "Tell us about your resources", icon: <SquareStack className="w-5 h-5" /> },
  { id: 3, title: "Your Schedule", subtitle: "How much time can you commit?", icon: <Clock className="w-5 h-5" /> },
  { id: 4, title: "What to Grow", subtitle: "Your produce preferences", icon: <Leaf className="w-5 h-5" /> },
  { id: 5, title: "Experience Level", subtitle: "How seasoned is your green thumb?", icon: <GraduationCap className="w-5 h-5" /> },
  { id: 6, title: "Existing Setup", subtitle: "Tools and current garden setup", icon: <Wrench className="w-5 h-5" /> },
];

const PRODUCE_SUGGESTIONS = [
  "Tomatoes", "Basil", "Peppers", "Cucumbers", "Zucchini", "Kale",
  "Lettuce", "Spinach", "Carrots", "Radishes", "Beets", "Garlic",
  "Onions", "Green beans", "Peas", "Corn", "Squash", "Pumpkins",
  "Strawberries", "Blueberries", "Herbs (mixed)", "Sunflowers",
  "Lavender", "Mint", "Rosemary", "Thyme", "Chives", "Eggplant",
  "Swiss chard", "Arugula",
];

export default function GardenForm() {
  const [, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatingMessage, setGeneratingMessage] = useState("");
  const [selectedPlants, setSelectedPlants] = useState<string[]>([]);
  const [additionalPlants, setAdditionalPlants] = useState("");

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      location: "",
      gardenSpace: "",
      budget: "",
      timeAvailable: "",
      producePreferences: "",
      experienceLevel: "",
      existingTools: "",
      additionalNotes: "",
    },
  });

  const generatingMessages = [
    "Analyzing your location and climate zone...",
    "Selecting the best plants for your space...",
    "Building your personalized planting calendar...",
    "Creating your shopping list and budget breakdown...",
    "Adding pollinator and pest deterrent recommendations...",
    "Finalizing your complete garden plan...",
  ];

  const togglePlant = (plant: string) => {
    const updated = selectedPlants.includes(plant)
      ? selectedPlants.filter((p) => p !== plant)
      : [...selectedPlants, plant];
    setSelectedPlants(updated);
    const combined = [...updated, ...(additionalPlants.trim() ? [additionalPlants.trim()] : [])].join(", ");
    form.setValue("producePreferences", combined, { shouldValidate: false });
  };

  const syncAdditionalPlants = (value: string) => {
    setAdditionalPlants(value);
    const combined = [...selectedPlants, ...(value.trim() ? [value.trim()] : [])].join(", ");
    form.setValue("producePreferences", combined, { shouldValidate: false });
  };

  const validateStep = async (step: number): Promise<boolean> => {
    const fieldsPerStep: Record<number, (keyof FormData)[]> = {
      1: ["location"],
      2: ["gardenSpace", "budget"],
      3: ["timeAvailable"],
      4: ["producePreferences"],
      5: ["experienceLevel"],
      6: [],
    };
    const fields = fieldsPerStep[step] || [];
    const result = await form.trigger(fields);
    return result;
  };

  const handleNext = async () => {
    const valid = await validateStep(currentStep);
    if (valid && currentStep < STEPS.length) {
      setCurrentStep((s) => s + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep((s) => s - 1);
  };

  const onSubmit = async (data: FormData) => {
    setIsGenerating(true);
    let msgIndex = 0;
    setGeneratingMessage(generatingMessages[0]);

    const interval = setInterval(() => {
      msgIndex = (msgIndex + 1) % generatingMessages.length;
      setGeneratingMessage(generatingMessages[msgIndex]);
    }, 2500);

    try {
      const response = await apiRequest("POST", "/api/generate-garden-plan", {
        location: data.location,
        gardenSpace: data.gardenSpace,
        budget: data.budget,
        timeAvailable: data.timeAvailable,
        producePreferences: data.producePreferences,
        experienceLevel: data.experienceLevel,
        existingTools: data.existingTools || "",
        additionalNotes: data.additionalNotes || "",
      });

      const result = await response.json();
      clearInterval(interval);
      localStorage.setItem("gardenPlan", JSON.stringify(result.plan));
      localStorage.setItem("gardenFormData", JSON.stringify(data));
      setLocation("/results");
    } catch (err) {
      clearInterval(interval);
      setIsGenerating(false);
      console.error(err);
    }
  };

  if (isGenerating) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6">
        <div className="text-center max-w-md">
          <div className="relative mb-8">
            <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
              <Loader2 className="w-12 h-12 text-primary animate-spin" />
            </div>
            <div className="absolute -top-2 -right-2">
              <img src={leafIcon} alt="" className="w-10 h-12 object-contain opacity-50 animate-bounce" style={{ animationDelay: "0.5s" }} />
            </div>
          </div>
          <h2
            className="text-2xl font-bold mb-3"
            style={{ fontFamily: "Candara, Georgia, serif" }}
          >
            Growing Your Garden Plan...
          </h2>
          <p className="text-muted-foreground text-sm mb-8 transition-all duration-500">
            {generatingMessage}
          </p>
          <div className="space-y-2">
            {generatingMessages.slice(0, 4).map((msg, i) => (
              <div key={i} className="flex items-center gap-3 text-sm text-muted-foreground">
                <div className="w-4 h-4 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                  <div className="w-2 h-2 rounded-full bg-primary animate-pulse" style={{ animationDelay: `${i * 0.3}s` }} />
                </div>
                {msg.replace("...", "")}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="w-full px-6 py-4 flex items-center justify-between border-b border-border bg-card">
        <button onClick={() => setLocation("/")} data-testid="button-logo-back">
          <img src={gtgLogo} alt="Green Thumb Gardening" className="h-10 object-contain" />
        </button>
        <span className="text-sm text-muted-foreground font-medium">
          Step {currentStep} of {STEPS.length}
        </span>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center px-6 py-10">
        <div className="w-full max-w-xl">
          <div className="mb-8">
            <Progress value={(currentStep / STEPS.length) * 100} className="h-2 mb-4" />
            <div className="flex gap-2 flex-wrap">
              {STEPS.map((step) => (
                <div
                  key={step.id}
                  className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full transition-colors ${
                    step.id === currentStep
                      ? "bg-primary text-primary-foreground"
                      : step.id < currentStep
                      ? "bg-primary/20 text-primary"
                      : "bg-muted text-muted-foreground"
                  }`}
                  data-testid={`step-indicator-${step.id}`}
                >
                  {step.icon}
                  {step.title}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-card border border-card-border rounded-lg p-8">
            <div className="mb-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-md bg-primary/10 text-primary flex items-center justify-center">
                  {STEPS[currentStep - 1].icon}
                </div>
                <div>
                  <h1
                    className="text-xl font-bold"
                    style={{ fontFamily: "Candara, Georgia, serif" }}
                    data-testid="text-step-title"
                  >
                    {STEPS[currentStep - 1].title}
                  </h1>
                  <p className="text-sm text-muted-foreground">{STEPS[currentStep - 1].subtitle}</p>
                </div>
              </div>
            </div>

            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              {currentStep === 1 && (
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="location" className="text-sm font-medium mb-1.5 block">
                      City & State / Region
                    </Label>
                    <Input
                      id="location"
                      placeholder="e.g., Austin, Texas or Portland, Oregon"
                      {...form.register("location")}
                      data-testid="input-location"
                    />
                    {form.formState.errors.location && (
                      <p className="text-destructive text-xs mt-1">{form.formState.errors.location.message}</p>
                    )}
                    <p className="text-xs text-muted-foreground mt-1.5">
                      We use this to tailor recommendations to your climate zone and frost dates.
                    </p>
                  </div>
                </div>
              )}

              {currentStep === 2 && (
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="gardenSpace" className="text-sm font-medium mb-1.5 block">
                      <SquareStack className="w-4 h-4 inline mr-1.5" />
                      Available Garden Space (square feet)
                    </Label>
                    <Input
                      id="gardenSpace"
                      type="number"
                      placeholder="e.g., 50"
                      {...form.register("gardenSpace")}
                      data-testid="input-garden-space"
                    />
                    {form.formState.errors.gardenSpace && (
                      <p className="text-destructive text-xs mt-1">{form.formState.errors.gardenSpace.message}</p>
                    )}
                    <div className="flex flex-wrap gap-2 mt-2">
                      {["10 sq ft (container garden)", "25 sq ft (small bed)", "50 sq ft (medium bed)", "100+ sq ft (large garden)"].map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => form.setValue("gardenSpace", s.split(" ")[0])}
                          className="text-xs bg-secondary text-secondary-foreground px-2.5 py-1 rounded-md hover-elevate"
                          data-testid={`button-space-preset-${s.split(" ")[0]}`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="budget" className="text-sm font-medium mb-1.5 block">
                      <DollarSign className="w-4 h-4 inline mr-1.5" />
                      Setup Budget (USD)
                    </Label>
                    <Input
                      id="budget"
                      type="number"
                      placeholder="e.g., 200"
                      {...form.register("budget")}
                      data-testid="input-budget"
                    />
                    {form.formState.errors.budget && (
                      <p className="text-destructive text-xs mt-1">{form.formState.errors.budget.message}</p>
                    )}
                    <div className="flex flex-wrap gap-2 mt-2">
                      {["50", "100", "200", "500", "1000+"].map((b) => (
                        <button
                          key={b}
                          type="button"
                          onClick={() => form.setValue("budget", b.replace("+", ""))}
                          className="text-xs bg-secondary text-secondary-foreground px-2.5 py-1 rounded-md hover-elevate"
                          data-testid={`button-budget-preset-${b}`}
                        >
                          ${b}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 3 && (
                <div>
                  <Label htmlFor="timeAvailable" className="text-sm font-medium mb-1.5 block">
                    <Clock className="w-4 h-4 inline mr-1.5" />
                    Time Available Per Week
                  </Label>
                  <Select
                    onValueChange={(v) => form.setValue("timeAvailable", v)}
                    defaultValue={form.getValues("timeAvailable")}
                  >
                    <SelectTrigger id="timeAvailable" data-testid="select-time-available">
                      <SelectValue placeholder="How many hours per week can you garden?" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1-2">1–2 hours/week (minimal maintenance)</SelectItem>
                      <SelectItem value="3-5">3–5 hours/week (moderate commitment)</SelectItem>
                      <SelectItem value="6-10">6–10 hours/week (dedicated gardener)</SelectItem>
                      <SelectItem value="10+">10+ hours/week (intensive gardening)</SelectItem>
                    </SelectContent>
                  </Select>
                  {form.formState.errors.timeAvailable && (
                    <p className="text-destructive text-xs mt-1">{form.formState.errors.timeAvailable.message}</p>
                  )}
                  <p className="text-xs text-muted-foreground mt-2">
                    We'll recommend plants that fit your schedule — from low-maintenance herbs to high-yield vegetable gardens.
                  </p>
                </div>
              )}

              {currentStep === 4 && (
                <div className="space-y-5">
                  <div>
                    <Label className="text-sm font-medium mb-2 block">
                      Select plants you'd like to grow
                    </Label>
                    <p className="text-xs text-muted-foreground mb-3">
                      Pick as many as you like — we'll tailor your plan to fit them all in your space.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {PRODUCE_SUGGESTIONS.map((plant) => {
                        const isSelected = selectedPlants.includes(plant);
                        return (
                          <button
                            key={plant}
                            type="button"
                            onClick={() => togglePlant(plant)}
                            className={`text-xs px-3 py-1.5 rounded-md font-medium transition-colors relative ${
                              isSelected
                                ? "bg-primary text-primary-foreground"
                                : "bg-secondary text-secondary-foreground hover-elevate"
                            }`}
                            data-testid={`button-plant-${plant.toLowerCase().replace(/\s+/g, "-")}`}
                          >
                            {isSelected && <Check className="w-3 h-3 inline mr-1" />}
                            {plant}
                          </button>
                        );
                      })}
                    </div>
                    {selectedPlants.length > 0 && (
                      <p className="text-xs text-primary mt-2 font-medium">
                        {selectedPlants.length} plant{selectedPlants.length !== 1 ? "s" : ""} selected
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="additionalPlantsInput" className="text-sm font-medium mb-1.5 block">
                      Anything else you'd like to grow? (optional)
                    </Label>
                    <Textarea
                      id="additionalPlantsInput"
                      placeholder="e.g., dragon fruit, turmeric, lemongrass..."
                      rows={2}
                      value={additionalPlants}
                      onChange={(e) => syncAdditionalPlants(e.target.value)}
                      data-testid="textarea-produce-preferences"
                    />
                  </div>

                  {form.formState.errors.producePreferences && (
                    <p className="text-destructive text-xs">{form.formState.errors.producePreferences.message}</p>
                  )}
                </div>
              )}

              {currentStep === 5 && (
                <div>
                  <Label htmlFor="experienceLevel" className="text-sm font-medium mb-1.5 block">
                    Your gardening experience level
                  </Label>
                  <Select
                    onValueChange={(v) => form.setValue("experienceLevel", v)}
                    defaultValue={form.getValues("experienceLevel")}
                  >
                    <SelectTrigger id="experienceLevel" data-testid="select-experience-level">
                      <SelectValue placeholder="Select your gardening experience" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="beginner">Beginner — just getting started</SelectItem>
                      <SelectItem value="moderate">Moderate — grown some plants before</SelectItem>
                      <SelectItem value="advanced">Advanced — experienced gardener</SelectItem>
                    </SelectContent>
                  </Select>
                  {form.formState.errors.experienceLevel && (
                    <p className="text-destructive text-xs mt-1">{form.formState.errors.experienceLevel.message}</p>
                  )}
                  <p className="text-xs text-muted-foreground mt-2">
                    This helps us pitch recommendations at the right level — simpler care routines for beginners, more advanced techniques for experienced growers.
                  </p>
                </div>
              )}

              {currentStep === 6 && (
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="existingTools" className="text-sm font-medium mb-1.5 block">
                      Existing Tools or Garden Setup (optional)
                    </Label>
                    <Textarea
                      id="existingTools"
                      placeholder="e.g., I have a basic tool kit, raised bed frame, a watering can..."
                      rows={3}
                      {...form.register("existingTools")}
                      data-testid="textarea-existing-tools"
                    />
                    <p className="text-xs text-muted-foreground mt-1.5">
                      This helps us avoid suggesting things you already own and tailor your shopping list.
                    </p>
                  </div>
                  <div>
                    <Label htmlFor="additionalNotes" className="text-sm font-medium mb-1.5 block">
                      Anything else we should know? (optional)
                    </Label>
                    <Textarea
                      id="additionalNotes"
                      placeholder="e.g., I have deer in my yard, I prefer organic methods, I want to grow for donation..."
                      rows={3}
                      {...form.register("additionalNotes")}
                      data-testid="textarea-additional-notes"
                    />
                  </div>
                  <div className="bg-primary/5 border border-primary/20 rounded-md p-4">
                    <div className="flex items-start gap-3">
                      <Sprout className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium mb-1">Ready to generate your plan!</p>
                        <p className="text-xs text-muted-foreground">
                          Claude AI will analyze your inputs and create a fully personalized garden plan — including plant selection, planting calendar, shopping list, care schedule, and more.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-2">
                {currentStep > 1 && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleBack}
                    className="flex-1"
                    data-testid="button-back"
                  >
                    <ChevronLeft className="w-4 h-4 mr-1" />
                    Back
                  </Button>
                )}
                {currentStep < STEPS.length ? (
                  <Button
                    type="button"
                    onClick={handleNext}
                    className="flex-1"
                    data-testid="button-next"
                  >
                    Continue
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    className="flex-1"
                    data-testid="button-generate-plan"
                  >
                    <Sprout className="w-4 h-4 mr-2" />
                    Generate My Garden Plan
                  </Button>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
