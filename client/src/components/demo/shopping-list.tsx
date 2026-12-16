import { useState } from "react";
import { Check } from "lucide-react";
import type { ShoppingItem } from "@/demo/types";

const GROUPS = [
  { id: "essential", title: "Essentials" },
  { id: "recommended", title: "Recommended" },
  { id: "optional", title: "Nice to have" },
];

export function ShoppingList({ items, budget, ownedTools }: { items: ShoppingItem[]; budget: number; ownedTools: string[] }) {
  const [checked, setChecked] = useState<Set<number>>(new Set());
  const total = items.reduce((sum, item) => sum + (Number(item.estimatedCost) || 0), 0);
  const toggle = (index: number) => setChecked((current) => {
    const next = new Set(current);
    next.has(index) ? next.delete(index) : next.add(index);
    return next;
  });

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
      <div className="gt-card p-2 sm:p-4">
        {GROUPS.map((group) => {
          const rows = items.map((item, index) => ({ item, index })).filter(({ item }) => (item.priority || "optional").toLowerCase() === group.id);
          if (!rows.length) return null;
          return (
            <div key={group.id} className="mb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground px-3 pt-3 pb-1">{group.title}</h3>
              {rows.map(({ item, index }) => (
                <label key={index} className="gt-task" data-done={checked.has(index)} data-testid={`shopping-item-${index}`}>
                  <input type="checkbox" checked={checked.has(index)} onChange={() => toggle(index)} />
                  <span className="flex-1 min-w-0">
                    <span className="gt-task-title font-semibold text-sm block">{item.item}</span>
                    <span className="text-xs text-muted-foreground">{item.quantity}{item.notes ? ` · ${item.notes}` : ""}</span>
                  </span>
                  <span className="text-sm font-bold">{Number(item.estimatedCost) ? `$${Number(item.estimatedCost).toFixed(0)}` : "Free"}</span>
                </label>
              ))}
            </div>
          );
        })}
      </div>
      <aside className="flex flex-col gap-4">
        <div className="gt-card p-5">
          <p className="text-sm text-muted-foreground">Estimated total</p>
          <p className="gt-title text-3xl font-bold" style={{ color: "#304f41" }} data-testid="text-shopping-total">${total.toFixed(0)}</p>
          <p className="text-sm text-muted-foreground">of your ${budget.toLocaleString()} budget</p>
          <div className="gt-mood-meter mt-3" aria-hidden="true"><span style={{ width: `${budget ? Math.min(100, (total / budget) * 100) : 100}%` }} /></div>
          <p className="text-xs text-muted-foreground mt-3">{checked.size} of {items.length} items checked off</p>
        </div>
        {ownedTools.length > 0 && (
          <div className="gt-card p-5">
            <h3 className="font-semibold text-sm mb-2">Already yours, so not on the list</h3>
            <ul className="text-sm flex flex-col gap-1">
              {ownedTools.map((tool) => (
                <li key={tool} className="flex items-center gap-2"><Check className="w-4 h-4 text-primary" aria-hidden="true" /> {tool}</li>
              ))}
            </ul>
          </div>
        )}
      </aside>
    </div>
  );
}
