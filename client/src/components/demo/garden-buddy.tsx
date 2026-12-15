import { useEffect, useRef, useState } from "react";
import type { Crop } from "@/demo/crops";

// Layered pixel buddy from the garden-buddy package: bed, weeds, crops, face, sparkles.
// All layers share one 66 x 68 px canvas, so they simply stack.

export type Mood = "thriving" | "okay" | "wilting";

const SLOTS = [
  { x: 22, y: 35 }, { x: 35, y: 35 }, { x: 48, y: 35 },
  { x: 14, y: 39 }, { x: 27, y: 39 }, { x: 40, y: 39 },
];

export const MOOD_THRESHOLDS = { thriving: 0.8, okay: 0.4 };

export function moodFor(done: number, total: number): Mood {
  const share = total ? done / total : 0;
  if (share >= MOOD_THRESHOLDS.thriving) return "thriving";
  if (share >= MOOD_THRESHOLDS.okay) return "okay";
  return "wilting";
}

interface Props {
  mood: Mood;
  /** Increments each time a task is completed, to play the cheer. */
  cheer: number;
  crops: Crop[];
  label: string;
}

export function GardenBuddy({ mood, cheer, crops, label }: Props) {
  const [face, setFace] = useState<string>(mood);
  const [cheering, setCheering] = useState(false);
  const cheeringRef = useRef(false);

  useEffect(() => {
    if (!cheeringRef.current) setFace(mood);
  }, [mood]);

  // Cheer: happy face, bounce and sparkles for 1.2 s, then settle into the real mood.
  useEffect(() => {
    if (!cheer) return;
    cheeringRef.current = true;
    setCheering(false);
    const raf = requestAnimationFrame(() => setCheering(true));
    setFace("thriving");
    const timer = setTimeout(() => {
      cheeringRef.current = false;
      setCheering(false);
      setFace(mood);
    }, 1200);
    return () => { cancelAnimationFrame(raf); clearTimeout(timer); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cheer]);

  // Idle blink every 3 to 5 s (thriving eyes are already closed in a smile).
  useEffect(() => {
    if (mood === "thriving") return;
    let blinkTimer: ReturnType<typeof setTimeout>;
    let openTimer: ReturnType<typeof setTimeout>;
    const loop = () => {
      blinkTimer = setTimeout(() => {
        if (!cheeringRef.current) {
          setFace(`${mood}-blink`);
          openTimer = setTimeout(() => { if (!cheeringRef.current) setFace(mood); }, 140);
        }
        loop();
      }, 2800 + Math.random() * 2600);
    };
    loop();
    return () => { clearTimeout(blinkTimer); clearTimeout(openTimer); };
  }, [mood]);

  const shown = crops.filter((crop) => crop.buddySprite).slice(0, SLOTS.length);

  return (
    <div className={`gb-buddy${cheering ? " is-cheering" : ""}`} data-mood={mood} role="img" aria-label={label} data-testid="garden-buddy">
      <img className="gb-layer" src="/garden-buddy/buddy/bed-cedar.svg" alt="" />
      <img className="gb-layer gb-weeds" src="/garden-buddy/overlays/weeds.svg" alt="" />
      <div className="gb-crops">
        {shown.map((crop, index) => {
          const sprite = crop.buddySprite!;
          const slot = SLOTS[index];
          return (
            <img
              key={crop.id}
              className="gb-crop"
              src={sprite.src}
              alt=""
              style={{ ["--x" as string]: slot.x - Math.floor(sprite.w / 2), ["--y" as string]: slot.y - sprite.h + 1, ["--w" as string]: sprite.w, ["--h" as string]: sprite.h }}
            />
          );
        })}
      </div>
      <img className="gb-layer gb-face" src={`/garden-buddy/buddy/face-${face}.svg`} alt="" data-testid={`buddy-face-${face}`} />
      <img className="gb-layer gb-spark gb-spark-1" src="/garden-buddy/overlays/sparkle-1.svg" alt="" />
      <img className="gb-layer gb-spark gb-spark-2" src="/garden-buddy/overlays/sparkle-2.svg" alt="" />
    </div>
  );
}
