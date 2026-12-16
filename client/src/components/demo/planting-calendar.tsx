import { useMemo, useState } from "react";
import { matchCrop, type Crop } from "@/demo/crops";
import type { CalendarMonth } from "@/demo/types";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const COLORS = { start: "#c7d8ea", transplant: "#4b7f64", harvest: "#e9a86b" } as const;
type Action = keyof typeof COLORS;
const LABELS: Record<Action, string> = { start: "Start or sow", transplant: "Transplant", harvest: "Harvest" };

function monthIndex(name: string) {
  const lower = name.trim().toLowerCase();
  return MONTHS.findIndex((month) => lower.startsWith(month.toLowerCase().slice(0, 3)));
}

export function PlantingCalendar({ calendar, crops }: { calendar: CalendarMonth[]; crops: Crop[] }) {
  const [view, setView] = useState<"season" | "months">("season");

  const byMonth = useMemo(() => {
    const map = new Map<number, CalendarMonth>();
    calendar.forEach((entry) => {
      const index = monthIndex(entry.month);
      if (index >= 0) map.set(index, entry);
    });
    return map;
  }, [calendar]);

  const actionsFor = (crop: Crop, month: number): Action[] => {
    const entry = byMonth.get(month);
    if (!entry) return [];
    const has = (list: string[] = []) => list.some((name) => matchCrop(name)?.id === crop.id);
    const actions: Action[] = [];
    if (has(entry.plantsToStart)) actions.push("start");
    if (has(entry.plantsToTransplant)) actions.push("transplant");
    if (has(entry.plantsToHarvest)) actions.push("harvest");
    return actions;
  };

  const active = Array.from(byMonth.entries())
    .filter(([, entry]) => [entry.plantsToStart, entry.plantsToTransplant, entry.plantsToHarvest].some((list) => list?.length))
    .map(([index]) => index);
  const first = active.length ? Math.min(...active) : 0;
  const last = active.length ? Math.max(...active) : 11;
  const shown = Array.from({ length: last - first + 1 }, (_, i) => first + i);
  const rows = crops.filter((crop) => shown.some((month) => actionsFor(crop, month).length));

  return (
    <div className="flex flex-col gap-4">
      <div className="gt-format-tabs self-start" role="group" aria-label="Calendar view">
        <button type="button" aria-pressed={view === "season"} onClick={() => setView("season")} data-testid="calendar-view-season">Season</button>
        <button type="button" aria-pressed={view === "months"} onClick={() => setView("months")} data-testid="calendar-view-months">Month by month</button>
      </div>

      {view === "season" ? (
        <div className="gt-card p-4 sm:p-5 flex flex-col gap-3">
          <p className="text-xs text-muted-foreground md:hidden">Swipe sideways to see the whole season.</p>
          <div className="overflow-x-auto">
            <div className="gt-cal-grid" style={{ gridTemplateColumns: `110px repeat(${shown.length}, minmax(56px, 1fr))` }} role="table" aria-label="Planting calendar by crop">
              <div role="columnheader" />
              {shown.map((month) => (
                <div key={month} role="columnheader" className="gt-cal-head text-xs font-bold text-muted-foreground">{MONTHS[month].slice(0, 3)}</div>
              ))}
              {rows.map((crop) => (
                <div key={crop.id} role="row" className="contents">
                  <div role="rowheader" className="gt-cal-rowhead flex items-center gap-2 text-sm font-semibold">
                    <img src={crop.sprite} alt="" className="gt-sprite w-6 h-6" /> {crop.label}
                  </div>
                  {shown.map((month) => {
                    const actions = actionsFor(crop, month);
                    const background = actions.length === 0 ? "transparent"
                      : actions.length === 1 ? COLORS[actions[0]]
                      : `linear-gradient(90deg, ${actions.map((a, i) => `${COLORS[a]} ${(i / actions.length) * 100}% ${((i + 1) / actions.length) * 100}%`).join(", ")})`;
                    return (
                      <div
                        key={month}
                        role="cell"
                        className="gt-cal-slot"
                        title={actions.length ? `${crop.label}: ${actions.map((a) => LABELS[a].toLowerCase()).join(" and ")} in ${MONTHS[month]}` : undefined}
                        aria-label={actions.length ? `${MONTHS[month]}: ${actions.map((a) => LABELS[a]).join(", ")}` : `${MONTHS[month]}: nothing`}
                      >
                        <span className="gt-cal-cell" style={{ background }} />
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap gap-4 text-xs">
            {(Object.keys(COLORS) as Action[]).map((action) => (
              <span key={action} className="inline-flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded-sm" style={{ background: COLORS[action] }} /> {LABELS[action]}
              </span>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {shown.map((month) => {
            const entry = byMonth.get(month);
            return (
              <div key={month} className="gt-card p-4">
                <h3 className="gt-title font-bold text-lg mb-2">{MONTHS[month]}</h3>
                {entry?.activities?.length ? (
                  <ul className="text-sm flex flex-col gap-1.5 list-disc pl-4">
                    {entry.activities.map((activity) => <li key={activity}>{activity}</li>)}
                  </ul>
                ) : (
                  <p className="text-sm text-muted-foreground">A quiet month in the garden.</p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
