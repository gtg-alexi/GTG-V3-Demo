import { useState } from "react";
import { Check, Plus, X } from "lucide-react";
import spriteSheet from "@assets/sprite_sheet_updated_1796308763149.png";
import "./garden-planner.css";

type ProduceItem = { name: string; kind: string; sprite?: number; color: string };
type Stand = { title: string; kind: string; items: ProduceItem[] };

const vegetableStands: Stand[] = [
  { title: "Bulb vegetables", kind: "bulb", items: [
    { name: "Garlic", kind: "garlic", sprite: 10, color: "#eee9c9" }, { name: "Onions", kind: "onion", sprite: 11, color: "#bf5471" },
  ] },
  { title: "Root vegetables", kind: "root", items: [
    { name: "Carrots", kind: "carrot", sprite: 1, color: "#df8d42" }, { name: "Radishes", kind: "radish", sprite: 13, color: "#cf5376" },
    { name: "Beets", kind: "beet", color: "#964765" },
  ] },
  { title: "Tuber vegetables", kind: "tuber", items: [
    { name: "Potatoes", kind: "potato", sprite: 12, color: "#dab978" },
  ] },
  { title: "Stem vegetables", kind: "stem", items: [
    { name: "Celery", kind: "celery", color: "#83a877" }, { name: "Leeks", kind: "leek", sprite: 16, color: "#91a878" },
  ] },
  { title: "Leafy vegetables", kind: "leafy", items: [
    { name: "Lettuce", kind: "lettuce", sprite: 2, color: "#a6c98a" }, { name: "Spinach", kind: "spinach", color: "#4e8064" },
    { name: "Kale", kind: "kale", color: "#567b58" }, { name: "Swiss chard", kind: "chard", color: "#71966c" },
    { name: "Arugula", kind: "arugula", color: "#91a966" },
  ] },
  { title: "Flower vegetables", kind: "flower", items: [
    { name: "Broccoli", kind: "broccoli", sprite: 4, color: "#46795c" }, { name: "Cauliflower", kind: "cauliflower", color: "#d9d6b5" },
  ] },
  { title: "Fruit vegetables", kind: "fruit", items: [
    { name: "Tomatoes", kind: "tomato", sprite: 0, color: "#c75e50" }, { name: "Peppers", kind: "pepper", sprite: 3, color: "#547e60" },
    { name: "Cucumbers", kind: "cucumber", color: "#609466" }, { name: "Zucchini", kind: "zucchini", color: "#527a58" },
    { name: "Squash", kind: "squash", color: "#dcaa51" }, { name: "Pumpkins", kind: "pumpkin", color: "#d98343" },
    { name: "Eggplant", kind: "eggplant", sprite: 7, color: "#79638f" }, { name: "Green beans", kind: "beans", color: "#77a052" },
    { name: "Peas", kind: "peas", color: "#83a54f" }, { name: "Corn", kind: "corn", sprite: 6, color: "#e0c34d" },
  ] },
];

const extras: Stand[] = [
  { title: "Herb patch", kind: "herb", items: [
    { name: "Basil", kind: "basil", sprite: 8, color: "#4d8060" }, { name: "Mint", kind: "mint", sprite: 9, color: "#78a783" },
    { name: "Rosemary", kind: "rosemary", color: "#658767" }, { name: "Thyme", kind: "thyme", color: "#8b9d63" },
    { name: "Chives", kind: "chives", color: "#729866" }, { name: "Herbs (mixed)", kind: "herbs", color: "#6f9362" },
  ] },
  { title: "Fruit basket", kind: "berry", items: [
    { name: "Strawberries", kind: "strawberry", sprite: 5, color: "#d8585c" }, { name: "Blueberries", kind: "blueberry", color: "#586f91" },
    { name: "Lemon", kind: "lemon", sprite: 15, color: "#e4c94e" },
  ] },
  { title: "Pollinator flowers", kind: "blossom", items: [
    { name: "Sunflowers", kind: "sunflower", color: "#d6a43d" }, { name: "Lavender", kind: "lavender", color: "#8a789c" },
  ] },
];

const spriteUrl = spriteSheet;
const allProduce = [...vegetableStands, ...extras].flatMap((stand) => stand.items);
const knownProduceNames = new Set(allProduce.map((item) => item.name));

function ProduceArt({ item }: { item: ProduceItem }) {
  if (item.sprite !== undefined) {
    const col = item.sprite % 4;
    const row = Math.floor(item.sprite / 4);
    const top = ["8.2%", "30.7%", "53.4%", "76%", "98.7%"][row];
    const left = ["3.4%", "35.4%", "67.5%", "99.5%"][col];
    return <span aria-hidden="true" className="gt-produce-sprite" style={{
      backgroundImage: `url("${spriteUrl}")`,
      backgroundSize: "405% 535%",
      backgroundPosition: `${left} ${top}`,
    }} />;
  }
  const color = item.color;
  const kind = item.kind;
  if (["spinach", "kale", "chard", "arugula"].includes(kind)) {
    const leafShape = kind === "kale" ? "M31 51l-7-10 6-6-8-8 11 3-2-13 8 10 8-9-1 14 12-4-8 10 8 5-14 1-4 10z"
      : kind === "chard" ? "M30 55l3-22-11-9 3-6 12 12 7-18 7 2-6 21 12-9 5 5-17 14-3 13z"
      : kind === "arugula" ? "M32 55l-7-13 5-8-10-9 12 4 1-15 7 14 10-10-5 15 13-3-11 9 7 9-15-5-1 12z"
      : "M31 54l-5-11 4-8-10-10 13 5 2-16 6 15 11-9-6 16 12-2-11 8 5 9-14-5-2 10z";
    return <svg aria-hidden="true" viewBox="0 0 64 64" className="gt-produce-svg" shapeRendering="crispEdges">
      <path d="M30 56h5V34h-5z" fill={kind === "chard" ? "#d49c76" : "#668c59"} />
      <path d={leafShape} fill={color} /><path d="M31 51l2-19m3 10 10-8m-12 5-10-8" stroke={kind === "chard" ? "#e3d1a6" : "#a5bf73"} strokeWidth="2" />
      {kind === "chard" && <path d="M32 38h4v17h-4z" fill="#d3a280" />}
    </svg>;
  }
  if (kind === "beet") return <svg aria-hidden="true" viewBox="0 0 64 64" className="gt-produce-svg" shapeRendering="crispEdges">
    <path d="M27 19h10v10H27zM19 16h8v8h-8zm19-5h8v11h-8z" fill="#628858" /><path d="M26 25h14v6h8v12h-8v8H27v-7h-9V32h8z" fill={color} /><path d="M30 48h8l-4 12z" fill="#e5d8b8" /><path d="M27 30h6v6h-6z" fill="#c97982" />
  </svg>;
  if (kind === "celery") return <svg aria-hidden="true" viewBox="0 0 64 64" className="gt-produce-svg" shapeRendering="crispEdges">
    <path d="M17 18h8v30h-8zm11-10h8v42h-8zm11 8h8v32h-8z" fill={color} /><path d="M17 17 9 9h9l7 10zm20-4 8-9h8l-9 17zm-9-7-2-6h8l4 15z" fill="#60885a" /><path d="M17 47h30v8H17z" fill="#b4c79a" />
  </svg>;
  if (kind === "cauliflower") return <svg aria-hidden="true" viewBox="0 0 64 64" className="gt-produce-svg" shapeRendering="crispEdges">
    <path d="M22 38h20v15H22z" fill="#b8bd8c" /><path d="M13 28h10v12H13zm9-10h11v12H22zm11 3h12v12H33zm7 10h10v11H40zM17 31h9v10h-9z" fill={color} /><path d="M26 20h7v6h-7zm11 3h7v6h-7z" fill="#f2eed8" />
  </svg>;
  if (kind === "cucumber" || kind === "zucchini") return <svg aria-hidden="true" viewBox="0 0 64 64" className="gt-produce-svg" shapeRendering="crispEdges">
    <path d={kind === "cucumber" ? "M17 24h8v-5h20v5h7v16h-7v5H25v-5h-8z" : "M13 30h7v-7h29v7h5v12h-5v6H20v-6h-7z"} fill={color} />
    <path d="M17 28h5v7h-5zm29 4h5v7h-5z" fill="#a4bf78" /><path d={kind === "cucumber" ? "M27 24h4v4h-4zm10 10h4v4h-4zm-5-11h3v3h-3z" : "M25 31h5v4h-5zm11 7h4v4h-4z"} fill="#d7dda0" />
    <path d="M19 24h-6v-7h8zm25-3 5-8 7 2-7 10z" fill="#58804f" />
  </svg>;
  if (kind === "squash" || kind === "pumpkin") return <svg aria-hidden="true" viewBox="0 0 64 64" className="gt-produce-svg" shapeRendering="crispEdges">
    <path d={kind === "pumpkin" ? "M28 14h8v8h-8zM15 24h9v-4h7v4h7v-4h7v4h5v20h-8v7H24v-7h-9z" : "M28 14h8v10h-8zM17 26h9v-5h15v5h8v17h-8v7H24v-7h-7z"} fill={color} />
    <path d="M30 22h5v27h-5z" fill="#e9b75c" /><path d="M18 30h5v10h-5zm25-2h5v14h-5z" fill="#f0bc5e" /><path d="M29 12h8v7h-8z" fill="#587b4c" />
  </svg>;
  if (kind === "beans" || kind === "peas") return <svg aria-hidden="true" viewBox="0 0 64 64" className="gt-produce-svg" shapeRendering="crispEdges">
    <path d={kind === "beans" ? "M14 18h8v8h8v8h9v8h9v8h-9v-8h-9v-8h-8v-8h-8z" : "M15 23h9v-5h19v5h8v17h-8v5H24v-5h-9z"} fill={color} />
    {kind === "peas" && <path d="M23 26h7v8h-7zm12 0h7v8h-7zm-6 9h7v7h-7z" fill="#b5c66b" />}
    <path d="M17 18 11 9h8l6 11zm29 4 7-9h8l-8 13z" fill="#628b55" />
  </svg>;
  if (["rosemary", "thyme", "chives", "herbs"].includes(kind)) return <svg aria-hidden="true" viewBox="0 0 64 64" className="gt-produce-svg" shapeRendering="crispEdges">
    {kind === "chives" ? <path d="M19 54 20 14h4l2 40zm10 0 1-48h4l2 48zm10 0 2-40h4l-1 40z" fill={color} /> : kind === "rosemary" ? <path d="M29 55V13h5v42zM23 21h8v4h-8zm9 7h9v4h-9zm-9 7h8v4h-8zm9 7h9v4h-9zm-9 7h8v4h-8z" fill={color} /> : <path d="M30 55V18h4v37zM24 25h8v5h-8zm8 8h10v5H32zm-8 8h8v5h-8z" fill={color} />}
    {kind !== "chives" && <path d="M31 18 24 9h8l4 8zm4 12 7-9h8l-9 13zm-4 9-8-8h8l5 7z" fill="#63865b" />}
  </svg>;
  if (kind === "blueberry") return <svg aria-hidden="true" viewBox="0 0 64 64" className="gt-produce-svg" shapeRendering="crispEdges">
    <path d="M28 14h8v8h-8zM20 20h8v6h-8zm16 0h8v6h-8z" fill="#567950" />
    <path d="M13 31h9v-6h10v6h10v-5h9v10h-5v11h-9v6H25v-6h-9V36h-3z" fill={color} />
    <path d="M19 32h5v5h-5zm13-4h5v5h-5zm11 8h5v5h-5zm-15 8h5v5h-5z" fill="#8998ba" />
  </svg>;
  if (kind === "lavender") return <svg aria-hidden="true" viewBox="0 0 64 64" className="gt-produce-svg" shapeRendering="crispEdges">
    <path d="M30 31h5v28h-5zM19 40h12v5H19zm16 7h10v5H35z" fill="#648556" />
    <path d="M28 6h9v7h-9zm-9 8h9v7h-9zm18-3h9v7h-9zm-15 7h9v8h-9zm14 2h9v8h-9zm-8 2h9v8h-9z" fill={color} />
    <path d="M30 11h5v6h-5zm-7 4h5v5h-5zm17 2h5v5h-5z" fill="#c5a4ae" />
  </svg>;
  return (
    <svg aria-hidden="true" viewBox="0 0 64 64" className="gt-produce-svg" shapeRendering="crispEdges">
      <path d="M28 8h8v12h-8zM20 20h8v8h-8zm16 0h8v8h-8z" fill="#496b4d" />
      {kind === "sunflower" ? (
        <>
          <path d="M30 30h5v29h-5zM22 39h8v5h-8zm13 6h8v5h-8z" fill="#64855b" />
          <path d="M22 8h8v7h-8zm12-4h8v9h-8zm8 8h7v8h-7zm-23 1h7v8h-7z" fill={color} />
          <path d="M29 3h8v8h-8zm16 7h8v8h-8z" fill="#e1c46d" />
        </>
      ) : (
        <>
          <path d="M25 20h16v7h8v18h-7v8H23v-8h-7V29h9z" fill={color} />
          <path d="M25 24h7v7h-7zm-5 10h6v8h-6zm19 1h6v8h-6z" fill="#eadca8" />
          <path d="M30 14h8v9h-8z" fill="#527756" />
        </>
      )}
    </svg>
  );
}

function StandPanel({ stand, selected, onToggle }: { stand: Stand; selected: string[]; onToggle: (name: string) => void }) {
  return (
    <section className={`gt-stand gt-stand-${stand.kind}`} aria-label={stand.title}>
      <div className="gt-stand-sign"><span>{stand.title}</span><span className="gt-stand-count">{stand.items.length} picks</span></div>
      <div className="gt-stand-canopy" aria-hidden="true" />
      <div className="gt-stand-shelf">
        {stand.items.map((item) => {
          const active = selected.includes(item.name);
          return (
            <button
              type="button"
              key={item.name}
              className={`gt-produce-button ${active ? "is-selected" : ""}`}
              aria-label={`${item.name}${active ? ", selected" : ", add to basket"}`}
              aria-pressed={active}
              title={item.name}
              draggable
              onDragStart={(event) => event.dataTransfer.setData("text/plain", item.name)}
              onClick={() => onToggle(item.name)}
              data-testid={`button-plant-${item.name.toLowerCase().replace(/\s+/g, "-")}`}
            >
              <span className="gt-produce-art"><ProduceArt item={item} /></span>
              <span className="gt-produce-name">{item.name}</span>
              {active && <span className="gt-picked-mark"><Check size={12} /></span>}
            </button>
          );
        })}
      </div>
    </section>
  );
}

export function ProducePicker({ selected, onChange }: { selected: string[]; onChange: (plants: string[]) => void }) {
  const [showExtras, setShowExtras] = useState(true);
  const toggle = (name: string) => onChange(selected.includes(name) ? selected.filter((plant) => plant !== name) : [...selected, name]);
  const remove = (name: string) => onChange(selected.filter((plant) => plant !== name));

  return (
    <div className="gt-market">
      <div className="gt-market-intro">
        <div><p className="gt-kicker">The little garden market</p><h2>Fill your growing basket</h2></div>
        <p>Tap a crop or drag it to the basket. Focus a little pixel crop to see its name.</p>
      </div>
      <div className="gt-market-layout">
        <div className="gt-market-stalls gt-market-stalls-left" aria-label="Vegetable stands, families one through four">
          {vegetableStands.slice(0, 4).map((stand) => <StandPanel key={stand.kind} stand={stand} selected={selected} onToggle={toggle} />)}
        </div>
        <aside className="gt-basket-wrap">
          <div
            className={`gt-basket ${selected.length ? "has-produce" : ""}`}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              const name = event.dataTransfer.getData("text/plain");
              if (knownProduceNames.has(name) && !selected.includes(name)) toggle(name);
            }}
            aria-label="Garden basket"
          >
            <div className="gt-basket-header"><span>YOUR BASKET</span><b>{selected.length.toString().padStart(2, "0")}</b></div>
            <div className="gt-basket-art" aria-hidden="true">
              <div className="gt-basket-handle" />
              <div className="gt-basket-fill">
                {selected.length === 0 ? <span className="gt-basket-empty-icon"><Plus size={25} /></span> : selected.slice(0, 9).map((name, index) => {
                  const item = allProduce.find((produce) => produce.name === name);
                  return item ? <span key={name} className={`gt-basket-produce gt-fruit-${index % 5}`} title={name}><ProduceArt item={item} /></span> : null;
                })}
              </div>
              <div className="gt-basket-body" />
            </div>
            {selected.length === 0 ? <p className="gt-basket-empty">Your basket is waiting<br />for its first seedling.</p> : (
              <div className="gt-basket-items" aria-label="Selected produce">
                {selected.map((name) => (
                  <span className="gt-basket-chip" key={name}>{name}<button type="button" onClick={() => remove(name)} aria-label={`Remove ${name}`}><X size={12} /></button></span>
                ))}
              </div>
            )}
            <p className="gt-basket-hint">Click, tap or use Enter to add. Drag works too.</p>
          </div>
          <p className="gt-selection-note">{selected.length ? `${selected.length} kind${selected.length === 1 ? "" : "s"} of good things to grow.` : "Choose one or more crops to get started."}</p>
        </aside>
        <div className="gt-market-stalls gt-market-stalls-right" aria-label="Vegetable stands, families five through seven">
          {vegetableStands.slice(4).map((stand) => <StandPanel key={stand.kind} stand={stand} selected={selected} onToggle={toggle} />)}
          <button className="gt-extra-toggle" type="button" onClick={() => setShowExtras(!showExtras)} aria-expanded={showExtras}>
            {showExtras ? "Hide" : "Browse"} herb, fruit & flower extras
          </button>
          {showExtras && extras.map((stand) => <StandPanel key={stand.kind} stand={stand} selected={selected} onToggle={toggle} />)}
        </div>
      </div>
    </div>
  );
}
