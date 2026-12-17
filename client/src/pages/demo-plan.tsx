import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DemoHeader, scrollToSection, type DemoStepId } from "@/components/demo/demo-header";
import { BedEditor } from "@/components/demo/bed-editor";
import { PlantingCalendar } from "@/components/demo/planting-calendar";
import { ShoppingList } from "@/components/demo/shopping-list";
import { cropsForPlan } from "@/demo/crops";
import { PlanOverview, SectionHeading } from "@/components/demo/plan-overview";
import { loadDemoState } from "@/demo/store";
import "@/components/demo/demo.css";

const SECTIONS = ["plan", "bed", "calendar", "shopping"] as const;

export default function DemoPlan() {
  const [, setLocation] = useLocation();
  const { plan, profile, sources } = useMemo(loadDemoState, []);
  const crops = useMemo(() => cropsForPlan(plan.recommendedPlants.map((p) => p.name)), [plan]);
  const [active, setActive] = useState<DemoStepId>("plan");

  // Keep the pinned header in step with the section in view.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting);
        if (visible.length) setActive(visible[0].target.id as DemoStepId);
      },
      { rootMargin: "-35% 0px -60% 0px" },
    );
    SECTIONS.forEach((id) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, []);

  // Arriving from another page with #bed etc.
  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (hash) setTimeout(() => scrollToSection(hash), 50);
    else window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <DemoHeader active={active} />

      <main className="w-full">
        <section id="plan" className="gt-section max-w-6xl mx-auto px-5 sm:px-8 py-10" aria-labelledby="plan-title">
          <div className="mb-5">
            <p className="text-xs font-bold uppercase tracking-[0.14em]" style={{ color: "#9a6a3c" }}>Step 2 · Your plan</p>
            <h1 id="plan-title" className="gt-title text-3xl sm:text-4xl font-bold mt-1" style={{ color: "#304f41" }}>{plan.gardenOverview.title}</h1>
          </div>
          <PlanOverview plan={plan} profile={profile} sources={sources} />
        </section>

        <section id="bed" className="gt-section border-t border-border" aria-labelledby="bed-title">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10">
            <SectionHeading id="bed-title" eyebrow="Step 3 · Bed editor" title="Arrange your garden" lede="We drafted a layout that puts tall crops on the north side and good neighbors together. Drag plants to make it yours. Switch formats to try in-ground rows, containers or planter pots." />
            <BedEditor crops={crops} plants={plan.recommendedPlants} />
          </div>
        </section>

        <section id="calendar" className="gt-section border-t border-border" aria-labelledby="calendar-title">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10">
            <SectionHeading id="calendar-title" eyebrow="Step 4 · Planting calendar" title="When to plant and harvest" lede={profile.zone ? `Timed to ${profile.location}: last frost in early May, first frost in mid-October (zone ${profile.zone}).` : `Timed to the frost dates for ${profile.location}.`} />
            <PlantingCalendar calendar={plan.plantingCalendar} crops={crops} />
          </div>
        </section>

        <section id="shopping" className="gt-section border-t border-border" aria-labelledby="shopping-title">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10">
            <SectionHeading id="shopping-title" eyebrow="Step 5 · Shopping list" title="What to pick up" lede="Built from your plan, minus the tools you already own. Free and reused options are included." />
            <ShoppingList items={plan.shoppingList} budget={profile.budget} ownedTools={profile.ownedTools} />
            <div className="flex justify-end mt-8">
              <Button size="lg" onClick={() => setLocation("/demo/app")} className="text-base px-8" data-testid="button-enter-app">
                Enter the Green Thumb app <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
