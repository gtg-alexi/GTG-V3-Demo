import { useEffect, useMemo, useRef, useState } from "react";
import { CalendarDays, CloudSun, Home, LayoutGrid, MessageCircle, NotebookPen, ShieldCheck, ShoppingCart, Sprout, Tag } from "lucide-react";
import gtgLogo from "@assets/GTG_Text_Logo__1771974265275.png";
import { RestartDemoButton } from "@/components/demo/demo-header";
import { GardenBuddy, moodFor, type Mood } from "@/components/demo/garden-buddy";
import { BedEditor } from "@/components/demo/bed-editor";
import { PlantingCalendar } from "@/components/demo/planting-calendar";
import { ShoppingList } from "@/components/demo/shopping-list";
import { PlanOverview, SectionHeading } from "@/components/demo/plan-overview";
import { cropsForPlan, type Crop } from "@/demo/crops";
import { loadDemoState, readJSON, TASKS_KEY, writeJSON } from "@/demo/store";
import "@/components/demo/demo.css";

interface Task { id: string; title: string; why: string }

const CROP_TASKS: Record<string, Task> = {
  basil: { id: "basil", title: "Pinch the basil tips", why: "Pinching makes basil bushier and holds off flowering, so you get more leaves." },
  carrot: { id: "carrot", title: "Thin the carrot seedlings to 2 inches apart", why: "Crowded carrots stay small and twisted. Thinning gives each root room to grow." },
  lettuce: { id: "lettuce", title: "Sow another short row of lettuce", why: "Sowing a little every 2 to 3 weeks keeps salads coming all summer." },
  tomato: { id: "tomato", title: "Tie the tomato to its cage", why: "Supported stems stay off the soil, which keeps leaf diseases away." },
  pepper: { id: "pepper", title: "Check the peppers for aphids", why: "Aphids hide under leaves. A strong spray of water knocks them off without chemicals." },
};
const GENERAL_TASKS: Task[] = [
  { id: "water", title: "Water the bed deeply", why: "A deep soak twice a week grows deeper roots than a quick daily sprinkle." },
  { id: "weeds", title: "Pull weeds along the edges", why: "Weeds compete for water and food. Small ones pull out easily." },
  { id: "mulch", title: "Top up the straw mulch", why: "Mulch holds moisture in the soil and keeps weeds from sprouting." },
];

const DAILY_TASKS: Task[] = [
  { id: "daily-soil", title: "Check the soil with a finger", why: "If the top inch is dry, it's time to water. A 10 second check each day keeps roots from drying out." },
  { id: "daily-leaves", title: "Look under a few leaves for pests", why: "Catching pests the day they show up means you can pick them off by hand before they spread." },
  { id: "daily-pick", title: "Pick anything that's ready", why: "Harvesting often tells plants to keep producing, and nothing goes to waste." },
];

function weeklyTasks(crops: Crop[]): Task[] {
  const fromCrops = crops.map((crop) => CROP_TASKS[crop.id]).filter(Boolean);
  return [GENERAL_TASKS[0], ...fromCrops.slice(0, 2), GENERAL_TASKS[1]].slice(0, 4);
}

const MOOD_TEXT: Record<Mood, string> = {
  thriving: "is thriving",
  okay: "is doing okay",
  wilting: "is wilting a little",
};

const COMING_SOON = [
  { id: "assistant", icon: MessageCircle, title: "Ask Green Thumb", text: "Ask a question or snap a photo of a sick plant. Answers come from Cooperative Extension research." },
  { id: "journal", icon: NotebookPen, title: "Journal and harvests", text: "Notes, photos and harvest totals for your season, logged in three taps." },
  { id: "weather", icon: CloudSun, title: "Weather alerts", text: "Frost, heat and rain alerts that adjust this week's tasks for you." },
  { id: "pricing", icon: Tag, title: "Plans and pricing", text: "Free forever, or Plus at $25 a year for more gardens and assistant credits." },
  { id: "privacy", icon: ShieldCheck, title: "Privacy and export", text: "No ads, no data selling, and a one-click export of everything you've logged." },
];

// Sections that open inside the app, next to the sidebar. The address keeps the
// section (#bed etc.) so the browser back button moves between them.
const VIEWS = ["home", "plan", "bed", "calendar", "shopping"] as const;
type View = (typeof VIEWS)[number];

function viewFromHash(): View {
  const hash = window.location.hash.replace("#", "");
  return (VIEWS as readonly string[]).includes(hash) ? (hash as View) : "home";
}

function greetingFor(date: Date) {
  const hour = date.getHours();
  return hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
}

export default function DemoApp() {
  const { plan, profile, sources } = useMemo(loadDemoState, []);
  const [view, setView] = useState<View>(viewFromHash);
  const navRef = useRef<HTMLElement>(null);
  const crops = useMemo(() => cropsForPlan(plan.recommendedPlants.map((p) => p.name)), [plan]);
  const weekly = useMemo(() => weeklyTasks(crops), [crops]);
  const tasks = useMemo(() => [...DAILY_TASKS, ...weekly], [weekly]);
  const [done, setDone] = useState<string[]>(() => readJSON<string[]>(TASKS_KEY, [DAILY_TASKS[0].id, ...weekly.slice(0, 2).map((t) => t.id)]));
  const [openWhy, setOpenWhy] = useState<string | null>(null);
  const [cheer, setCheer] = useState(0);

  useEffect(() => writeJSON(TASKS_KEY, done), [done]);
  useEffect(() => { window.scrollTo(0, 0); }, []);
  useEffect(() => {
    const onPop = () => { setView(viewFromHash()); window.scrollTo(0, 0); };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  // On phones the menu is a sideways strip: keep the open item in sight.
  useEffect(() => {
    navRef.current?.querySelector<HTMLElement>('[aria-current="page"]')?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [view]);

  const open = (next: View) => {
    if (next !== view) window.history.pushState(null, "", next === "home" ? window.location.pathname : `#${next}`);
    setView(next);
    window.scrollTo(0, 0);
  };
  useEffect(() => {
    ["thriving", "okay", "wilting", "okay-blink", "wilting-blink"].forEach((face) => { new Image().src = `/garden-buddy/buddy/face-${face}.svg`; });
  }, []);

  const doneCount = tasks.filter((task) => done.includes(task.id)).length;
  const mood = moodFor(doneCount, tasks.length);
  const buddyName = "Kipo";
  const greeting = `${greetingFor(new Date())}${profile.firstName ? `, ${profile.firstName}` : ""}`;
  const summary = `${buddyName} ${MOOD_TEXT[mood]}; ${doneCount} of ${tasks.length} tasks done.`;

  const toggle = (id: string) => {
    const completing = !done.includes(id);
    setDone((current) => (completing ? [...current, id] : current.filter((value) => value !== id)));
    if (completing) setCheer((n) => n + 1);
  };

  const nav: { label: string; icon: typeof Home; view?: View; soon?: boolean; onClick: () => void }[] = [
    { label: "Home", icon: Home, view: "home", onClick: () => open("home") },
    { label: "My garden plan", icon: Sprout, view: "plan", onClick: () => open("plan") },
    { label: "Bed editor", icon: LayoutGrid, view: "bed", onClick: () => open("bed") },
    { label: "Planting calendar", icon: CalendarDays, view: "calendar", onClick: () => open("calendar") },
    { label: "Shopping list", icon: ShoppingCart, view: "shopping", onClick: () => open("shopping") },
    ...COMING_SOON.map((item) => ({
      label: item.title, icon: item.icon, soon: true,
      onClick: () => {
        // Coming soon cards live on Home, so go there first if needed.
        const scroll = () => document.getElementById(`soon-${item.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
        if (view === "home") scroll();
        else { open("home"); setTimeout(scroll, 60); }
      },
    })),
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      <aside className="md:w-64 shrink-0 bg-card border-b md:border-b-0 md:border-r border-border sticky top-0 z-30 md:self-start md:h-screen flex flex-col">
        <div className="flex items-center justify-between gap-3 px-4 py-3 md:py-5">
          <img src={gtgLogo} alt="Green Thumb Gardening" className="h-9 object-contain" />
          <RestartDemoButton className="md:hidden" />
        </div>
        <nav ref={navRef} aria-label="App" className="gt-app-nav flex md:flex-col gap-1 px-3 pb-3 overflow-x-auto md:overflow-x-visible md:overflow-y-auto md:min-h-0">
          {nav.map((item) => (
            <button key={item.label} type="button" onClick={item.onClick} aria-current={item.view === view ? "page" : undefined} className="shrink-0 md:shrink" data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, "-")}`}>
              <span className="inline-flex items-center gap-2.5 whitespace-nowrap"><item.icon className="w-4 h-4" aria-hidden="true" />{item.label}</span>
              {item.soon && <span className="gt-soon hidden md:inline">Soon</span>}
            </button>
          ))}
        </nav>
        <div className="hidden md:block mt-auto p-4"><RestartDemoButton className="w-full justify-center" /></div>
      </aside>

      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-6">
        {view === "plan" && (
          <section aria-labelledby="app-plan-title" className="max-w-6xl w-full">
            <SectionHeading id="app-plan-title" eyebrow="My garden plan" title={plan.gardenOverview.title} />
            <PlanOverview plan={plan} profile={profile} sources={sources} />
          </section>
        )}
        {view === "bed" && (
          <section aria-labelledby="app-bed-title" className="max-w-6xl w-full">
            <SectionHeading id="app-bed-title" eyebrow="Bed editor" title="Arrange your garden" lede="Drag plants to move them, or switch formats to try in-ground rows, containers or planter pots. Your layout is saved as you go." />
            <BedEditor crops={crops} plants={plan.recommendedPlants} />
          </section>
        )}
        {view === "calendar" && (
          <section aria-labelledby="app-calendar-title" className="max-w-6xl w-full">
            <SectionHeading id="app-calendar-title" eyebrow="Planting calendar" title="When to plant and harvest" lede={profile.zone ? `Timed to ${profile.location}: last frost in early May, first frost in mid-October (zone ${profile.zone}).` : `Timed to the frost dates for ${profile.location}.`} />
            <PlantingCalendar calendar={plan.plantingCalendar} crops={crops} />
          </section>
        )}
        {view === "shopping" && (
          <section aria-labelledby="app-shopping-title" className="max-w-6xl w-full">
            <SectionHeading id="app-shopping-title" eyebrow="Shopping list" title="What to pick up" lede="Built from your plan, minus the tools you already own. Free and reused options are included." />
            <ShoppingList items={plan.shoppingList} budget={profile.budget} ownedTools={profile.ownedTools} />
          </section>
        )}
        {view === "home" && <>
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
          <section className="gt-scene" aria-label={`Garden scene. ${summary}`} style={{ minHeight: 420 }}>
            <div className="gt-sign" aria-hidden="true">
              <div className="gt-sign-ropes"><span /><span /></div>
              <div className="gt-sign-board" data-testid="text-greeting">{greeting}</div>
            </div>
            <img className="gt-sun" src="/garden-buddy/sun.png" alt="" aria-hidden="true" />
            <div className="gt-buddy-wrap">
              <GardenBuddy mood={mood} cheer={cheer} crops={crops} label={summary} />
            </div>
          </section>

          <section className="gt-card p-5 flex flex-col gap-3" aria-labelledby="tasks-title">
            <div className="flex items-baseline justify-between gap-3">
              <h2 id="tasks-title" className="gt-title text-xl font-bold flex items-center gap-3">
                <span className="gt-mini-buddy xl:hidden" aria-hidden="true"><GardenBuddy mood={mood} cheer={cheer} crops={crops} label="" /></span>
                Your checklist
              </h2>
              <span className="text-sm text-muted-foreground" data-testid="text-task-count">{doneCount} of {tasks.length} done</span>
            </div>
            <div className="gt-mood-meter" aria-hidden="true"><span style={{ width: `${(doneCount / tasks.length) * 100}%` }} /></div>
            <p className="text-sm leading-5 min-h-[2.5rem]" aria-live="polite" data-testid="text-buddy-mood">
              <strong>{buddyName}</strong> {MOOD_TEXT[mood]}. {mood === "thriving" ? "Great week!" : "Check off tasks to cheer them up."}
            </p>
            {([["Today", "Quick daily check-ins, a few minutes each.", DAILY_TASKS], ["This week", "Bigger jobs to fit in any day this week.", weekly]] as const).map(([heading, hint, group]) => (
              <div key={heading} className="flex flex-col gap-1" data-testid={`task-group-${heading.toLowerCase().replace(/\s+/g, "-")}`}>
                <div className="flex items-baseline justify-between gap-2 pt-1">
                  <h3 className="gt-task-group">{heading}</h3>
                  <span className="text-xs text-muted-foreground">{group.filter((task) => done.includes(task.id)).length} of {group.length}</span>
                </div>
                <p className="text-xs text-muted-foreground -mt-0.5">{hint}</p>
                <ul className="flex flex-col -mx-2">
                  {group.map((task) => {
                    const isDone = done.includes(task.id);
                    return (
                      <li key={task.id}>
                        <label className="gt-task" data-done={isDone} data-testid={`task-${task.id}`}>
                          <input type="checkbox" checked={isDone} onChange={() => toggle(task.id)} />
                          <span className="flex-1">
                            <span className="gt-task-title text-sm font-semibold block">{task.title}</span>
                            {openWhy === task.id && <span className="text-xs text-muted-foreground block mt-1">{task.why}</span>}
                          </span>
                          <button
                            type="button"
                            className="text-xs font-semibold underline underline-offset-2 shrink-0 px-1 min-h-[28px]"
                            style={{ color: "#4b7f64" }}
                            aria-expanded={openWhy === task.id}
                            onClick={(event) => { event.preventDefault(); setOpenWhy((current) => (current === task.id ? null : task.id)); }}
                          >
                            Why?
                          </button>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </section>
        </div>

        <section aria-labelledby="soon-title">
          <h2 id="soon-title" className="gt-title text-xl font-bold mb-3">Coming soon to Green Thumb</h2>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {COMING_SOON.map((item) => (
              <article key={item.id} id={`soon-${item.id}`} className="gt-card p-5 flex flex-col gap-2" style={{ borderStyle: "dashed" }} data-testid={`card-soon-${item.id}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="w-10 h-10 rounded-lg grid place-items-center" style={{ background: "#eef3e4", color: "#304f41" }}><item.icon className="w-5 h-5" aria-hidden="true" /></span>
                  <span className="gt-soon">Coming soon</span>
                </div>
                <h3 className="gt-title text-lg font-bold">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.text}</p>
              </article>
            ))}
          </div>
        </section>
        </>}
      </main>
    </div>
  );
}
