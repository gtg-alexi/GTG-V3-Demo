import { useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { RotateCcw } from "lucide-react";
import gtgLogo from "@assets/GTG_Text_Logo__1771974265275.png";
import { resetDemo } from "@/demo/store";

export const DEMO_STEPS = [
  { id: "preview", label: "Plan preview", path: "/demo/preview" },
  { id: "plan", label: "Your plan", path: "/demo/plan", section: "plan" },
  { id: "bed", label: "Bed editor", path: "/demo/plan", section: "bed" },
  { id: "calendar", label: "Calendar", path: "/demo/plan", section: "calendar" },
  { id: "shopping", label: "Shopping list", path: "/demo/plan", section: "shopping" },
  { id: "app", label: "Your app", path: "/demo/app" },
] as const;

export type DemoStepId = (typeof DEMO_STEPS)[number]["id"];

export function scrollToSection(id: string) {
  const element = document.getElementById(id);
  if (!element) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  element.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}

export function RestartDemoButton({ className = "" }: { className?: string }) {
  const [, setLocation] = useLocation();
  return (
    <button
      type="button"
      className={`gt-demo-restart ${className}`}
      onClick={() => {
        resetDemo();
        window.scrollTo(0, 0);
        setLocation("/");
      }}
      data-testid="button-restart-demo"
    >
      <RotateCcw className="w-4 h-4" aria-hidden="true" />
      Restart demo
    </button>
  );
}

/** Pinned header used on every demo page. On the plan page its highlight follows the scroll position. */
export function DemoHeader({ active }: { active: DemoStepId }) {
  const [location, setLocation] = useLocation();
  const stepsRef = useRef<HTMLElement>(null);

  // On narrow screens the steps scroll sideways; keep the current one in view.
  useEffect(() => {
    const container = stepsRef.current;
    const current = container?.querySelector<HTMLElement>('[aria-current="step"]');
    if (!container || !current || container.scrollWidth <= container.clientWidth) return;
    container.scrollTo({ left: current.offsetLeft - container.clientWidth / 2 + current.clientWidth / 2, behavior: "smooth" });
  }, [active]);

  const go = (step: (typeof DEMO_STEPS)[number]) => {
    if ("section" in step && location === "/demo/plan") {
      scrollToSection(step.section);
      return;
    }
    setLocation("section" in step ? `${step.path}#${step.section}` : step.path);
  };

  return (
    <header className="gt-demo-header" data-testid="demo-header">
      <div className="gt-demo-header-inner">
        <button type="button" onClick={() => setLocation("/")} className="shrink-0" aria-label="Green Thumb Gardening home">
          <img src={gtgLogo} alt="Green Thumb Gardening" className="h-9 object-contain" />
        </button>
        <nav ref={stepsRef} aria-label="Demo steps" className="gt-demo-steps">
          {DEMO_STEPS.map((step, index) => (
            <button
              key={step.id}
              type="button"
              className="gt-demo-step"
              aria-current={step.id === active ? "step" : undefined}
              onClick={() => go(step)}
              data-testid={`step-${step.id}`}
            >
              <span className="gt-demo-step-num">{index + 1}</span>
              {step.label}
            </button>
          ))}
        </nav>
        <RestartDemoButton className="gt-demo-header-restart" />
      </div>
    </header>
  );
}
