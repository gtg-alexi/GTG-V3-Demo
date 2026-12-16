import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import { ArrowRight, ExternalLink, Flower2, Sun, Timer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DemoHeader, scrollToSection, type DemoStepId } from "@/components/demo/demo-header";
import { BedEditor } from "@/components/demo/bed-editor";
import { PlantingCalendar } from "@/components/demo/planting-calendar";
import { ShoppingList } from "@/components/demo/shopping-list";
import { cropsForPlan, matchCrop } from "@/demo/crops";
import { loadDemoState } from "@/demo/store";
import "@/components/demo/demo.css";

const SECTIONS = ["plan", "bed", "calendar", "shopping"] as const;

function SectionHeading({ id, eyebrow, title, lede }: { id: string; eyebrow: string; title: string; lede: string }) {
  return (
    <div className="mb-5">
      <p className="text-xs font-bold uppercase tracking-[0.14em]" style={{ color: "#9a6a3c" }}>{eyebrow}</p>
      <h2 id={id} className="gt-title text-3xl sm:text-4xl font-bold mt-1" style={{ color: "#304f41" }}>{title}</h2>
      <p className="text-muted-foreground mt-2 max-w-3xl">{lede}</p>
    </div>
  );
}

export default function DemoPlan() {
  const [, setLocation] = useLocation();
  const { plan, profile, sources } = useMemo(loadDemoState, []);
  const crops = useMemo(() => cropsForPlan(plan.recommendedPlants.map((p) => p.name)), [plan]);
  const [active, setActive] = useState<DemoStepId>("plan");
  const [summaryOpen, setSummaryOpen] = useState(false);
  const total = plan.shoppingList.reduce((sum, item) => sum + (Number(item.estimatedCost) || 0), 0);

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
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div className="flex flex-col gap-5 min-w-0">
              <div className="gt-card p-5 sm:p-6">
                <h2 className="gt-title text-xl font-bold mb-2">Plan summary</h2>
                <p id="plan-summary-text" className="gt-summary-clamp leading-relaxed" data-expanded={summaryOpen} data-testid="text-plan-summary">{plan.gardenOverview.summary}</p>
                <button type="button" className="gt-summary-toggle sm:hidden" aria-expanded={summaryOpen} aria-controls="plan-summary-text" onClick={() => setSummaryOpen((open) => !open)} data-testid="button-summary-toggle">
                  {summaryOpen ? "Show less" : "Read more"}
                </button>
                {sources.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-border">
                    <p className="text-xs font-semibold text-muted-foreground mb-2">Planting dates and spacing follow:</p>
                    <ul className="flex flex-col gap-1.5">
                      {sources.map((source) => (
                        <li key={source.url}>
                          <a href={source.url} target="_blank" rel="noreferrer" className="text-sm inline-flex items-center gap-1.5 underline underline-offset-2" style={{ color: "#304f41" }}>
                            {source.label} <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {plan.recommendedPlants.map((plant) => {
                  const crop = matchCrop(plant.name);
                  return (
                    <article key={plant.name} className="gt-card p-4 flex flex-col gap-2" data-testid={`card-crop-${plant.name}`}>
                      <div className="flex items-center gap-3">
                        {crop ? <img src={crop.sprite} alt="" className="gt-sprite w-10 h-10" /> : <span className="w-10 h-10 rounded-md" style={{ background: "#bad89e" }} />}
                        <div className="min-w-0">
                          <h3 className="gt-title font-bold text-lg leading-tight">{plant.name}</h3>
                          <p className="text-xs text-muted-foreground truncate">{plant.variety}</p>
                        </div>
                      </div>
                      <p className="text-sm leading-relaxed">{plant.notes}</p>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground mt-auto pt-1">
                        <span className="inline-flex items-center gap-1 capitalize"><Sun className="w-3.5 h-3.5" aria-hidden="true" />{plant.sunNeeds}</span>
                        <span className="inline-flex items-center gap-1"><Timer className="w-3.5 h-3.5" aria-hidden="true" />{plant.daysToHarvest} days</span>
                        {plant.type === "pollinator" && <span className="inline-flex items-center gap-1"><Flower2 className="w-3.5 h-3.5" aria-hidden="true" />Feeds pollinators</span>}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
            <aside className="gt-card p-5 flex flex-col gap-3 self-start">
              <h2 className="gt-title text-xl font-bold">At a glance</h2>
              {[
                `${plan.recommendedPlants.length} crops · ${profile.space}`,
                `Setup about $${total.toFixed(0)} of $${profile.budget.toLocaleString()}`,
                profile.hoursPerWeek,
                `Best season: ${plan.gardenOverview.bestSeason}`,
              ].map((fact) => (
                <p key={fact} className="text-sm rounded-lg px-3 py-2.5" style={{ background: "#f4f6ee" }}>{fact}</p>
              ))}
            </aside>
          </div>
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
