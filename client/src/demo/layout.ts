import { companionRelation, cropById, type Crop } from "./crops";

// Planting formats, the AI-style first draft, and the live layout warnings.

export type FormatId = "raised" | "inground" | "containers" | "pots";

export interface PlantingFormat {
  id: FormatId;
  label: string;
  description: string;
  rows: number;
  cols: number;
  shape: "square" | "row" | "pot";
  /** Rows run north to south, so tall crops belong in row 0. */
  hasNorth: boolean;
  /** Small containers can't hold large crops. */
  smallPots?: boolean;
}

export const FORMATS: PlantingFormat[] = [
  { id: "raised", label: "Raised bed", description: "4 × 8 ft raised bed · one square foot per square", rows: 4, cols: 8, shape: "square", hasNorth: true },
  { id: "inground", label: "In-ground rows", description: "Three 10 ft rows · one planting spot per foot", rows: 3, cols: 10, shape: "row", hasNorth: true },
  { id: "containers", label: "Containers", description: "Six 2-gallon containers on a patio or balcony", rows: 2, cols: 3, shape: "pot", hasNorth: false, smallPots: true },
  { id: "pots", label: "Planter pots", description: "Four 5-gallon planter pots or buckets", rows: 1, cols: 4, shape: "pot", hasNorth: false },
];

export type Layout = (string | null)[];
export type Layouts = Record<FormatId, Layout>;

export function formatById(id: FormatId): PlantingFormat {
  return FORMATS.find((format) => format.id === id) ?? FORMATS[0];
}

/** The first draft: tall crops at the back, one crop per container, large crops in the big pots. */
export function draftLayout(crops: Crop[], format: PlantingFormat): Layout {
  const cells = format.rows * format.cols;
  const layout: Layout = Array(cells).fill(null);
  if (!crops.length) return layout;

  if (format.shape === "pot") {
    const ordered = [...crops].sort((a, b) =>
      format.smallPots ? Number(!!a.large) - Number(!!b.large) : Number(!!b.large) - Number(!!a.large));
    for (let i = 0; i < cells && i < ordered.length; i++) layout[i] = ordered[i].id;
    return layout;
  }

  const perCrop = Math.max(1, Math.floor((cells * 0.85) / crops.length));
  const fill = (ordered: Crop[]): Layout => {
    const next: Layout = Array(cells).fill(null);
    let index = 0;
    for (const crop of ordered) {
      for (let n = 0; n < perCrop && index < cells; n++) next[index++] = crop.id;
    }
    return next;
  };

  // Tall crops go first (north). Within each group, try every order and keep the
  // one with no bad neighbors and the most good ones.
  const tall = crops.filter((crop) => crop.tall);
  const short = crops.filter((crop) => !crop.tall);
  const score = (candidate: Layout) => layoutWarnings(candidate, format)
    .reduce((sum, w) => sum + (w.kind === "good" ? -1 : w.kind === "avoid" ? 20 : 5), 0);
  let best = fill([...tall, ...short]);
  if (crops.length <= 7) {
    let bestScore = score(best);
    for (const t of permutations(tall)) {
      for (const s of permutations(short)) {
        const candidate = fill([...t, ...s]);
        const value = score(candidate);
        if (value < bestScore) { best = candidate; bestScore = value; }
      }
    }
  }
  return best;
}

function permutations<T>(items: T[]): T[][] {
  if (items.length <= 1) return [items];
  return items.flatMap((item, i) => permutations([...items.slice(0, i), ...items.slice(i + 1)]).map((rest) => [item, ...rest]));
}

export function draftAll(crops: Crop[]): Layouts {
  return Object.fromEntries(FORMATS.map((format) => [format.id, draftLayout(crops, format)])) as Layouts;
}

export interface LayoutWarning {
  kind: "avoid" | "tall" | "pot" | "good";
  message: string;
  cells: number[];
}

function neighbors(index: number, format: PlantingFormat): number[] {
  const row = Math.floor(index / format.cols), col = index % format.cols;
  const result: number[] = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const r = row + dr, c = col + dc;
      if (r >= 0 && r < format.rows && c >= 0 && c < format.cols) result.push(r * format.cols + c);
    }
  }
  return result;
}

const label = (id: string) => cropById(id)?.label ?? id;

export function layoutWarnings(layout: Layout, format: PlantingFormat): LayoutWarning[] {
  const warnings: LayoutWarning[] = [];
  const seenPairs = new Set<string>();

  layout.forEach((id, index) => {
    if (!id) return;
    const crop = cropById(id);
    for (const other of neighbors(index, format)) {
      const otherId = layout[other];
      if (!otherId || otherId === id) continue;
      const relation = companionRelation(id, otherId);
      if (!relation) continue;
      const key = [relation, ...[id, otherId].sort()].join(":");
      const existing = warnings.find((warning) => warning.kind === relation && seenPairs.has(key) && warning.message.includes(label(id)));
      if (seenPairs.has(key)) {
        existing?.cells.push(index, other);
        continue;
      }
      seenPairs.add(key);
      warnings.push(relation === "avoid"
        ? { kind: "avoid", message: `${label(id)} and ${label(otherId)} are poor neighbors. Move them apart.`, cells: [index, other] }
        : { kind: "good", message: `${label(id)} and ${label(otherId)} grow well together.`, cells: [index, other] });
    }

    if (format.hasNorth && crop?.tall) {
      const row = Math.floor(index / format.cols), col = index % format.cols;
      if (row > 0) {
        for (let dc = -1; dc <= 1; dc++) {
          const c = col + dc;
          if (c < 0 || c >= format.cols) continue;
          const behind = layout[(row - 1) * format.cols + c];
          const behindCrop = behind ? cropById(behind) : undefined;
          if (behindCrop && !behindCrop.tall) {
            const key = `tall:${id}:${behind}`;
            if (!seenPairs.has(key)) {
              seenPairs.add(key);
              warnings.push({ kind: "tall", message: `Tall ${label(id).toLowerCase()} will shade the ${label(behind!).toLowerCase()} north of it. Move it toward the back.`, cells: [index] });
            }
            break;
          }
        }
      }
    }

    if (format.smallPots && crop?.large) {
      const key = `pot:${id}`;
      if (!seenPairs.has(key)) {
        seenPairs.add(key);
        warnings.push({ kind: "pot", message: `${label(id)} needs at least a 5-gallon pot. Try the planter pots instead.`, cells: [index] });
      }
    }
  });

  const order = { avoid: 0, tall: 1, pot: 2, good: 3 };
  return warnings.sort((a, b) => order[a.kind] - order[b.kind]);
}
