import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Check, ChevronLeft, ChevronRight, X } from "lucide-react";
import "./garden-planner.css";

type ProduceItem = { name: string; kind: string; color: string };
type Stand = { title: string; kind: string; items: ProduceItem[] };

const vegetableStands: Stand[] = [
  { title: "Bulb vegetables", kind: "bulb", items: [
    { name: "Garlic", kind: "garlic", color: "#eee9c9" }, { name: "Onions", kind: "onions", color: "#bf5471" },
  ] },
  { title: "Root vegetables", kind: "root", items: [
    { name: "Carrots", kind: "carrots", color: "#df8d42" }, { name: "Radishes", kind: "radishes", color: "#cf5376" },
    { name: "Beets", kind: "beets", color: "#964765" },
  ] },
  { title: "Tuber vegetables", kind: "tuber", items: [
    { name: "Potatoes", kind: "potatoes", color: "#dab978" },
  ] },
  { title: "Stem vegetables", kind: "stem", items: [
    { name: "Celery", kind: "celery", color: "#83a877" }, { name: "Leeks", kind: "leeks", color: "#91a878" },
  ] },
  { title: "Leafy vegetables", kind: "leafy", items: [
    { name: "Lettuce", kind: "lettuce", color: "#a6c98a" }, { name: "Spinach", kind: "spinach", color: "#4e8064" },
    { name: "Kale", kind: "kale", color: "#567b58" }, { name: "Swiss chard", kind: "swiss-chard", color: "#71966c" },
    { name: "Arugula", kind: "arugula", color: "#91a966" },
  ] },
  { title: "Flower vegetables", kind: "flower", items: [
    { name: "Broccoli", kind: "broccoli", color: "#46795c" }, { name: "Cauliflower", kind: "cauliflower", color: "#d9d6b5" },
  ] },
  { title: "Fruit vegetables", kind: "fruit", items: [
    { name: "Tomatoes", kind: "tomatoes", color: "#c75e50" }, { name: "Peppers", kind: "peppers", color: "#547e60" },
    { name: "Cucumbers", kind: "cucumbers", color: "#609466" }, { name: "Zucchini", kind: "zucchini", color: "#527a58" },
    { name: "Squash", kind: "squash", color: "#dcaa51" }, { name: "Pumpkins", kind: "pumpkins", color: "#d98343" },
    { name: "Eggplant", kind: "eggplant", color: "#79638f" }, { name: "Green beans", kind: "green-beans", color: "#77a052" },
    { name: "Peas", kind: "peas", color: "#83a54f" }, { name: "Corn", kind: "corn", color: "#e0c34d" },
  ] },
];

const extras: Stand[] = [
  { title: "Herb patch", kind: "herb", items: [
    { name: "Basil", kind: "basil", color: "#4d8060" }, { name: "Mint", kind: "mint", color: "#78a783" },
    { name: "Rosemary", kind: "rosemary", color: "#658767" }, { name: "Thyme", kind: "thyme", color: "#8b9d63" },
    { name: "Chives", kind: "chives", color: "#729866" }, { name: "Herbs (mixed)", kind: "herbs", color: "#6f9362" },
  ] },
  { title: "Fruit basket", kind: "berry", items: [
    { name: "Strawberries", kind: "strawberries", color: "#d8585c" }, { name: "Blueberries", kind: "blueberries", color: "#586f91" },
    { name: "Lemon", kind: "lemon", color: "#e4c94e" },
  ] },
  { title: "Pollinator flowers", kind: "blossom", items: [
    { name: "Sunflowers", kind: "sunflowers", color: "#d6a43d" }, { name: "Lavender", kind: "lavender", color: "#8a789c" },
    { name: "Marigolds", kind: "marigolds", color: "#dfa044" },
    { name: "Nasturtiums", kind: "nasturtiums", color: "#d87943" },
    { name: "Bee balm", kind: "bee-balm", color: "#b66d91" },
  ] },
];

const assetRoot = "/green-thumb-sprites/assets";
const cropUrl = (kind: string) => `${assetRoot}/crops/svg/${kind}.svg`;
const allStands = [...vegetableStands, ...extras];
const allProduce = allStands.flatMap((stand) => stand.items);
const PHONE_QUERY = "(max-width: 720px)";

function usePhoneLayout() {
  const [phone, setPhone] = useState(() => typeof window !== "undefined" && window.matchMedia(PHONE_QUERY).matches);
  useEffect(() => {
    const mql = window.matchMedia(PHONE_QUERY);
    const onChange = () => setPhone(mql.matches);
    onChange();
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);
  return phone;
}

/** Phones: one farmstand at a time, with arrows, dots and swipe. */
function StandStepper({ selected, onToggle }: { selected: string[]; onToggle: (name: string) => void }) {
  const [index, setIndex] = useState(0);
  const touchStart = useRef<number | null>(null);
  const stand = allStands[index];
  const go = (next: number) => setIndex(Math.max(0, Math.min(allStands.length - 1, next)));
  const pickedHere = stand.items.filter((item) => selected.includes(item.name)).length;
  return (
    <div className="gt-stand-stepper" aria-roledescription="carousel" aria-label="Farmstands">
      <div className="gt-stepper-bar">
        <button type="button" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous farmstand" data-testid="button-stand-prev"><ChevronLeft size={18} /></button>
        <div className="gt-stepper-status" aria-live="polite">
          <b>{stand.title}</b>
          <span>Stand {index + 1} of {allStands.length}{pickedHere ? ` · ${pickedHere} picked` : ""}</span>
        </div>
        <button type="button" onClick={() => go(index + 1)} disabled={index === allStands.length - 1} aria-label="Next farmstand" data-testid="button-stand-next"><ChevronRight size={18} /></button>
      </div>
      <div
        className="gt-stepper-stage"
        onTouchStart={(event) => { touchStart.current = event.touches[0].clientX; }}
        onTouchEnd={(event) => {
          if (touchStart.current === null) return;
          const delta = event.changedTouches[0].clientX - touchStart.current;
          touchStart.current = null;
          if (Math.abs(delta) > 50) go(index + (delta < 0 ? 1 : -1));
        }}
      >
        <StandPanel key={stand.kind} stand={stand} selected={selected} onToggle={onToggle} />
      </div>
      <div className="gt-stepper-dots" role="group" aria-label="Jump to a farmstand">
        {allStands.map((item, dot) => (
          <button type="button" key={item.kind} className={dot === index ? "active" : item.items.some((produce) => selected.includes(produce.name)) ? "picked" : ""} onClick={() => go(dot)} aria-label={`${item.title}, stand ${dot + 1}`} aria-current={dot === index ? "true" : undefined} />
        ))}
      </div>
      {index < allStands.length - 1 && <button type="button" className="gt-stepper-next" onClick={() => go(index + 1)}>Next stand: {allStands[index + 1].title} <ChevronRight size={16} /></button>}
    </div>
  );
}
const knownProduceNames = new Set(allProduce.map((item) => item.name));

function ProduceArt({ item }: { item: ProduceItem }) {
  if (item.kind === "herbs") {
    return (
      <span aria-hidden="true" className="gt-herb-composite">
        <img src={cropUrl("basil")} alt="" />
        <img src={cropUrl("mint")} alt="" />
        <img src={cropUrl("rosemary")} alt="" />
      </span>
    );
  }
  return <img src={cropUrl(item.kind)} alt="" aria-hidden="true" />;
}

function StandPanel({ stand, selected, onToggle }: { stand: Stand; selected: string[]; onToggle: (name: string) => void }) {
  return (
    <section className="gt-stand" style={{ "--gt-cols": Math.min(stand.items.length, 3) } as CSSProperties} aria-label={stand.title}>
      <div className="gt-stand-canopy" aria-hidden="true" />
      <div className="gt-stand-sign"><span>{stand.title}</span><span className="gt-stand-count">{stand.items.length} picks</span></div>
      <div className="gt-stand-grid">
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
              {active && <span className="gt-picked-mark"><Check size={10} /></span>}
            </button>
          );
        })}
      </div>
      <div className="gt-stand-shelf" aria-hidden="true" />
    </section>
  );
}

export function ProducePicker({ selected, onChange }: { selected: string[]; onChange: (plants: string[]) => void }) {
  const toggle = (name: string) => onChange(selected.includes(name) ? selected.filter((plant) => plant !== name) : [...selected, name]);
  const remove = (name: string) => onChange(selected.filter((plant) => plant !== name));
  const phone = usePhoneLayout();

  return (
    <div className="gt-market">
      <div className="gt-market-intro">
        <div><p className="gt-kicker">The little garden market</p><h2>Fill your growing basket</h2></div>
        <p>Tap a crop or drag it to the basket. Focus a little pixel crop to see its name.</p>
      </div>
      <div className="gt-market-layout">
        {!phone && <div className="gt-market-stalls gt-market-stalls-left" aria-label="Bulb, root, tuber, stem, herb and fruit stands">
          {vegetableStands.slice(0, 4).map((stand) => <StandPanel key={stand.kind} stand={stand} selected={selected} onToggle={toggle} />)}
          {extras.slice(0, 2).map((stand) => <StandPanel key={stand.kind} stand={stand} selected={selected} onToggle={toggle} />)}
        </div>}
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
              <img className="gt-basket-layer gt-basket-back" src={`${assetRoot}/basket/svg/basket-back.svg`} alt="" />
              <div className="gt-basket-fill">
                {selected.slice(0, 9).map((name, index) => {
                  const item = allProduce.find((produce) => produce.name === name);
                  return item ? <span key={name} className={`gt-basket-produce gt-fruit-${index % 5}`} title={name}><ProduceArt item={item} /></span> : null;
                })}
              </div>
              <img className="gt-basket-layer gt-basket-front" src={`${assetRoot}/basket/svg/basket-front.svg`} alt="" />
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
        {phone ? <div className="gt-market-stalls-phone"><StandStepper selected={selected} onToggle={toggle} /></div> : <div className="gt-market-stalls gt-market-stalls-right" aria-label="Leafy, flower, fruit vegetable and pollinator stands">
          {vegetableStands.slice(4).map((stand) => <StandPanel key={stand.kind} stand={stand} selected={selected} onToggle={toggle} />)}
          {extras.slice(2).map((stand) => <StandPanel key={stand.kind} stand={stand} selected={selected} onToggle={toggle} />)}
        </div>}
      </div>
    </div>
  );
}
