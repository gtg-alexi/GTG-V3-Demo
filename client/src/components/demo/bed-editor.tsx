import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { AlertTriangle, Heart, RotateCcw, Trash2, Undo2 } from "lucide-react";
import { cropById, matchCrop, type Crop } from "@/demo/crops";
import { FORMATS, draftAll, formatById, layoutWarnings, type FormatId, type Layout, type Layouts } from "@/demo/layout";
import { LAYOUT_KEY, readJSON, writeJSON } from "@/demo/store";
import type { Plant } from "@/demo/types";

interface Drag {
  cropId: string;
  from: number | null;
  x: number;
  y: number;
}

interface Props {
  crops: Crop[];
  plants: Plant[];
}

const DRAG_THRESHOLD = 6;

export function BedEditor({ crops, plants }: Props) {
  const palette = useMemo(() => {
    const list = [...crops];
    const marigold = cropById("marigold");
    if (marigold && !list.some((crop) => crop.id === "marigold")) list.push(marigold);
    return list;
  }, [crops]);

  const draft = useMemo(() => draftAll(crops), [crops]);
  const [formatId, setFormatId] = useState<FormatId>("raised");
  const [layouts, setLayouts] = useState<Layouts>(() => {
    const saved = readJSON<Layouts | null>(LAYOUT_KEY, null);
    return saved && FORMATS.every((format) => Array.isArray(saved[format.id])) ? saved : draft;
  });
  const [history, setHistory] = useState<Layouts[]>([]);
  const [armed, setArmed] = useState<string | null>(null); // crop picked from the palette for tap-to-place
  const [selected, setSelected] = useState<number | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const pending = useRef<{ cropId: string; from: number | null; x: number; y: number } | null>(null);
  const suppressClick = useRef(false);
  const bedRef = useRef<HTMLDivElement>(null);

  const format = formatById(formatId);
  const layout = layouts[formatId];

  useEffect(() => writeJSON(LAYOUT_KEY, layouts), [layouts]);

  const commit = (next: Layout) => {
    setHistory((h) => [...h.slice(-30), layouts]);
    setLayouts((current) => ({ ...current, [formatId]: next }));
  };

  const placed = (cropId: string, from: number | null, to: number, base: Layout): Layout => {
    const next = [...base];
    if (from !== null) next[from] = base[to];
    next[to] = cropId;
    return next;
  };

  // The layout as it would be if the plant being dragged were dropped on the hovered square.
  const preview = drag && hover !== null ? placed(drag.cropId, drag.from, hover, layout) : layout;
  const warnings = useMemo(() => layoutWarnings(preview, format), [preview, format]);
  const warnByCell = new Map<number, string>();
  warnings.filter((w) => w.kind !== "good").forEach((w) => w.cells.forEach((cell) => warnByCell.set(cell, w.kind)));
  const problems = warnings.filter((w) => w.kind !== "good");
  const goods = warnings.filter((w) => w.kind === "good");

  const slotAt = (x: number, y: number): number | null => {
    const element = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-slot]");
    return element && bedRef.current?.contains(element) ? Number(element.dataset.slot) : null;
  };

  useEffect(() => {
    const move = (event: PointerEvent) => {
      const start = pending.current;
      if (!start) return;
      if (!drag) {
        if (Math.hypot(event.clientX - start.x, event.clientY - start.y) < DRAG_THRESHOLD) return;
        setArmed(null);
      }
      setDrag({ cropId: start.cropId, from: start.from, x: event.clientX, y: event.clientY });
      setHover(slotAt(event.clientX, event.clientY));
    };
    const up = (event: PointerEvent) => {
      const start = pending.current;
      pending.current = null;
      if (!start || !drag) return;
      suppressClick.current = true;
      const target = slotAt(event.clientX, event.clientY);
      if (target !== null) {
        if (target !== start.from) commit(placed(start.cropId, start.from, target, layout));
        setSelected(target);
      } else if (start.from !== null) {
        // Dragged off the bed: remove the plant.
        const next = [...layout];
        next[start.from] = null;
        commit(next);
        setSelected(null);
      }
      setDrag(null);
      setHover(null);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  });

  const startPress = (event: ReactPointerEvent, cropId: string, from: number | null) => {
    if (event.button !== 0) return;
    suppressClick.current = false;
    pending.current = { cropId, from, x: event.clientX, y: event.clientY };
  };

  const clickSlot = (index: number) => {
    if (suppressClick.current) { suppressClick.current = false; return; }
    if (armed) {
      commit(placed(armed, null, index, layout));
      setSelected(index);
      return;
    }
    setSelected(layout[index] ? index : null);
  };

  const clickPalette = (cropId: string) => {
    if (suppressClick.current) { suppressClick.current = false; return; }
    setArmed((current) => (current === cropId ? null : cropId));
    setSelected(null);
  };

  const removeSelected = () => {
    if (selected === null) return;
    const next = [...layout];
    next[selected] = null;
    commit(next);
    setSelected(null);
  };

  const undo = () => {
    const previous = history[history.length - 1];
    if (!previous) return;
    setHistory((h) => h.slice(0, -1));
    setLayouts(previous);
    setSelected(null);
  };

  const resetDraft = () => {
    commit(draft[formatId]);
    setSelected(null);
  };

  const selectedCrop = selected !== null && layout[selected] ? cropById(layout[selected]!) : undefined;
  const selectedPlant = selectedCrop ? plants.find((plant) => matchCrop(plant.name)?.id === selectedCrop.id) : undefined;
  const dragCrop = drag ? cropById(drag.cropId) : undefined;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="gt-format-tabs" role="group" aria-label="Planting format">
          {FORMATS.map((f) => (
            <button key={f.id} type="button" aria-pressed={f.id === formatId} onClick={() => { setFormatId(f.id); setSelected(null); }} data-testid={`format-${f.id}`}>
              {f.label}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={undo} disabled={!history.length} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border bg-white text-sm font-semibold disabled:opacity-40 min-h-[40px]" data-testid="button-undo">
            <Undo2 className="w-4 h-4" aria-hidden="true" /> Undo
          </button>
          <button type="button" onClick={resetDraft} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border bg-white text-sm font-semibold min-h-[40px]" data-testid="button-reset-layout">
            <RotateCcw className="w-4 h-4" aria-hidden="true" /> Reset to AI draft
          </button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[200px_minmax(0,1fr)_260px]">
        <div className="gt-card p-4 flex flex-col gap-2">
          <h3 className="font-semibold text-sm">Add plants</h3>
          <p className="text-xs text-muted-foreground">Drag onto the bed, or tap a plant then tap a square.</p>
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-2">
            {palette.map((crop) => (
              <button
                key={crop.id}
                type="button"
                className="gt-palette-item"
                aria-pressed={armed === crop.id}
                onPointerDown={(event) => startPress(event, crop.id, null)}
                onClick={() => clickPalette(crop.id)}
                onDragStart={(event) => event.preventDefault()}
                data-testid={`palette-${crop.id}`}
              >
                <img src={crop.sprite} alt="" className="gt-sprite" draggable={false} />
                {crop.label}
              </button>
            ))}
          </div>
        </div>

        <div className="gt-card p-4 flex flex-col gap-3 min-w-0">
          <div className="flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
            <span>{format.description}</span>
            {format.hasNorth && <span>North ↑ tall crops at the back</span>}
          </div>
          <div
            ref={bedRef}
            className="gt-bed"
            data-shape={format.shape}
            style={{ gridTemplateColumns: `repeat(${format.cols}, minmax(0, 1fr))`, maxWidth: format.shape === "pot" ? 520 : undefined, margin: format.shape === "pot" ? "0 auto" : undefined, width: "100%" }}
            data-testid="bed-grid"
          >
            {preview.map((cropId, index) => {
              const crop = cropId ? cropById(cropId) : undefined;
              const isDragSource = drag?.from === index && hover !== index;
              return (
                <button
                  key={index}
                  type="button"
                  className="gt-slot"
                  data-slot={index}
                  data-filled={!!crop}
                  data-hover={hover === index}
                  data-selected={selected === index}
                  data-warn={warnByCell.get(index)}
                  aria-label={crop ? `${crop.label}, square ${index + 1}` : `Empty square ${index + 1}`}
                  onPointerDown={(event) => crop && startPress(event, crop.id, index)}
                  onClick={() => clickSlot(index)}
                  style={{ opacity: isDragSource ? 0.35 : 1 }}
                  data-testid={`slot-${index}`}
                >
                  {crop && <img src={crop.sprite} alt="" className="gt-sprite" draggable={false} />}
                </button>
              );
            })}
          </div>

          <div aria-live="polite" className="flex flex-col gap-2 min-h-[44px]">
            {problems.length === 0 && (
              <p className="text-sm rounded-lg px-3 py-2" style={{ background: "#eef3e4", color: "#304f41" }}>
                No spacing or neighbor problems in this layout.
              </p>
            )}
            {problems.slice(0, 3).map((warning) => (
              <p key={warning.message} className="text-sm rounded-lg px-3 py-2 flex gap-2 items-start" style={{ background: "#fbf1df", color: "#6b4420" }} data-testid="layout-warning">
                <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" /> {warning.message}
              </p>
            ))}
            {goods.slice(0, 2).map((warning) => (
              <p key={warning.message} className="text-sm rounded-lg px-3 py-2 flex gap-2 items-start" style={{ background: "#eef3e4", color: "#304f41" }}>
                <Heart className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" /> {warning.message}
              </p>
            ))}
          </div>
        </div>

        <div className="gt-card p-4 flex flex-col gap-3" aria-live="polite">
          {selectedCrop ? (
            <>
              <div className="flex items-center gap-3">
                <img src={selectedCrop.sprite} alt="" className="gt-sprite w-10 h-10" />
                <div>
                  <h3 className="font-semibold gt-title text-lg leading-tight">{selectedCrop.label}</h3>
                  {selectedPlant?.variety && <p className="text-xs text-muted-foreground">{selectedPlant.variety}</p>}
                </div>
              </div>
              {selectedPlant && (
                <dl className="text-sm grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
                  <dt className="text-muted-foreground">Spacing</dt><dd>{selectedPlant.spacing}</dd>
                  <dt className="text-muted-foreground">Sun</dt><dd className="capitalize">{selectedPlant.sunNeeds}</dd>
                  <dt className="text-muted-foreground">Harvest</dt><dd>{selectedPlant.daysToHarvest} days</dd>
                </dl>
              )}
              {selectedCrop.good.length > 0 && (
                <p className="text-sm"><span className="font-semibold">Good neighbors:</span> {selectedCrop.good.map((id) => cropById(id)?.label.toLowerCase() ?? id).join(", ")}</p>
              )}
              {selectedCrop.avoid.length > 0 && (
                <p className="text-sm"><span className="font-semibold">Keep away from:</span> {selectedCrop.avoid.map((id) => cropById(id)?.label.toLowerCase() ?? id).join(", ")}</p>
              )}
              <button type="button" onClick={removeSelected} className="mt-auto inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-border bg-white text-sm font-semibold min-h-[44px]" data-testid="button-remove-plant">
                <Trash2 className="w-4 h-4" aria-hidden="true" /> Remove plant
              </button>
            </>
          ) : (
            <>
              <h3 className="font-semibold text-sm">Plant details</h3>
              <p className="text-sm text-muted-foreground">
                Tap a plant in the bed to see its spacing and its good and bad neighbors. Drag a plant off the bed to remove it.
              </p>
            </>
          )}
        </div>
      </div>

      {drag && dragCrop && (
        <img src={dragCrop.sprite} alt="" className="gt-drag-ghost gt-sprite" style={{ left: drag.x, top: drag.y }} />
      )}
    </div>
  );
}
