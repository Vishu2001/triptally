"use client";

import { useEffect, useState } from "react";

const EVERY_MS = 7000;

// Destination advice beside the plan it is about: a few tips per destination, one after another. It pauses while you hover
// or focus it, and the bars let you jump to any tip.
export default function ProTip({ place, tips }: { place: string; tips: string[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || tips.length < 2) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % tips.length), EVERY_MS);
    return () => clearInterval(timer);
  }, [paused, tips.length]);

  if (tips.length === 0) return null;
  const tip = tips[index % tips.length];

  return (
    <aside className="w-full rounded-xl border border-dashed border-line bg-black/40 px-3.5 pt-1.5 pb-3"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-[0.8125rem] font-semibold text-hero-accent">Before you go to {place}</p>
        {tips.length > 1 && (
          <div className="flex shrink-0">
            {tips.map((t, i) => (
              <button key={t} type="button" onClick={() => setIndex(i)} aria-label={`Tip ${i + 1} of ${tips.length}`} aria-current={i === index}
                className="group grid h-7 w-6 place-items-center">
                <span className={`block h-[3px] w-4 rounded-full transition-colors ${i === index ? "bg-ink" : "bg-white/35 group-hover:bg-white/60"}`} />
              </button>
            ))}
          </div>
        )}
      </div>
      <p key={tip} aria-live="polite" className="animate-tip-text text-sm leading-snug text-ink">{tip}</p>
    </aside>
  );
}
