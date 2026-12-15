import { useMemo } from "react";
import { useLocation } from "wouter";
import { ArrowRight, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DemoHeader } from "@/components/demo/demo-header";
import { cropById, cropsForPlan, matchCrop } from "@/demo/crops";
import { draftLayout, FORMATS } from "@/demo/layout";
import { loadDemoState } from "@/demo/store";
import "@/components/demo/demo.css";

export default function DemoPreview() {
  const [, setLocation] = useLocation();
  const { plan, profile } = useMemo(loadDemoState, []);
  const crops = useMemo(() => cropsForPlan(plan.recommendedPlants.map((p) => p.name)), [plan]);
  const thumb = useMemo(() => draftLayout(crops, FORMATS[0]), [crops]);
  const firstSteps = plan.setupInstructions.slice(0, 3);
  const greeting = profile.firstName ? `${profile.firstName}, your garden plan is ready` : "Your garden plan is ready";
  const facts = [profile.location, profile.zone && `Zone ${profile.zone}`, profile.space, `$${profile.budget.toLocaleString()} budget`, profile.hoursPerWeek].filter(Boolean);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <DemoHeader active="preview" />
      <main className="w-full max-w-6xl mx-auto px-5 sm:px-8 py-8 sm:py-10 flex flex-col gap-6">
        <div>
          <h1 className="gt-title text-3xl sm:text-4xl font-bold" style={{ color: "#304f41" }} data-testid="text-preview-title">{greeting}</h1>
          <p className="text-muted-foreground mt-2">{facts.join(" · ")}</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <section className="gt-card p-5 sm:p-6 flex flex-col gap-5">
            <div>
              <h2 className="gt-title text-xl font-bold mb-3">Your crops</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {plan.recommendedPlants.map((plant) => {
                  const crop = matchCrop(plant.name);
                  return (
                    <div key={plant.name} className="flex items-center gap-3 rounded-xl px-3 py-2.5" style={{ background: "#f4f6ee" }}>
                      {crop ? <img src={crop.sprite} alt="" className="gt-sprite w-9 h-9 shrink-0" /> : <span className="w-9 h-9 rounded-md shrink-0" style={{ background: "#bad89e" }} />}
                      <span className="min-w-0">
                        <span className="block font-semibold text-sm truncate">{plant.name}</span>
                        <span className="block text-xs text-muted-foreground truncate">{plant.variety}</span>
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
            <div>
              <h2 className="gt-title text-xl font-bold mb-3">Your first 2 weeks</h2>
              <ol className="flex flex-col gap-2">
                {firstSteps.map((step, index) => (
                  <li key={step.title} className="rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4" style={{ background: "#f4f6ee" }}>
                    <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "#4b7f64", minWidth: 60 }}>Week {index < 2 ? 1 : 2}</span>
                    <span className="flex-1">
                      <span className="block font-semibold text-sm">{step.title}</span>
                      <span className="block text-xs text-muted-foreground">{step.description}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><Clock className="w-3.5 h-3.5" aria-hidden="true" />{step.estimatedTime}</span>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <aside className="gt-card p-5 sm:p-6 flex flex-col gap-3 self-start">
            <h2 className="gt-title text-xl font-bold">Layout preview</h2>
            <div className="gt-bed" data-shape="square" style={{ gridTemplateColumns: "repeat(8, minmax(0, 1fr))", gap: 3, padding: 6 }} aria-label="Thumbnail of the drafted raised bed layout" role="img">
              {thumb.map((id, index) => {
                const crop = id ? cropById(id) : undefined;
                return (
                  <span key={index} className="gt-slot" style={{ borderRadius: 4, borderWidth: 0 }}>
                    {crop && <img src={crop.sprite} alt="" className="gt-sprite" />}
                  </span>
                );
              })}
            </div>
            <p className="text-sm text-muted-foreground">A first draft of your raised bed. You can rearrange it in the bed editor.</p>
          </aside>
        </div>

        <div className="flex justify-end">
          <Button size="lg" onClick={() => setLocation("/demo/plan")} className="text-base px-8" data-testid="button-see-full-plan">
            See my full plan <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </div>
      </main>
    </div>
  );
}
