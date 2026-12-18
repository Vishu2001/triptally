"use client";

import { useEffect, useRef } from "react";

import { track } from "@/lib/analytics";
import { dishesOf, mapUrl, type Dish } from "@/lib/food";
import Card from "./Card";

// The local dishes worth trying, and where. Shown only for destinations we've written it for.
export default function WhatToEat({ destination }: { destination: { key: string; name: string } }) {
  const dishes = dishesOf(destination.key);
  const list = useRef<HTMLUListElement>(null);

  // Counted once per destination, when the list is really on screen.
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      track("food_view", { place: destination.name });
    }, { threshold: 0.3 });
    observer.observe(el);
    return () => observer.disconnect();
  }, [destination.key, destination.name]);

  if (dishes.length === 0) return null;

  return (
    <Card id="food" title="What to eat" subtitle="Local dishes and places known for them. Prices are a guide.">
      <ul ref={list} className="grid gap-x-10 sm:grid-cols-2">
        {dishes.map((d) => (
          <li key={d.name} className="border-t border-white/15 py-3.5">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="flex min-w-0 items-baseline gap-2 font-semibold"><KindMark kind={d.kind} />{d.name}</h3>
              {d.price && <span className="shrink-0 text-sm text-muted">{d.price}</span>}
            </div>
            <p className="mt-1 text-sm leading-relaxed text-muted">{d.about}</p>
            {d.eateries.map((e) => (
              <a key={e.name} href={mapUrl(e, destination.name)} target="_blank" rel="noopener noreferrer"
                onClick={() => track("food_tap", { eatery: e.name, dish: d.name, place: destination.name })}
                className="block py-1.5 text-sm leading-snug hover:underline">
                <span className="font-semibold text-hero-accent">{e.name} ↗</span>
                <span className="text-muted"> &middot; {e.area}</span>
              </a>
            ))}
          </li>
        ))}
      </ul>
    </Card>
  );
}

const MARK_COLORS: Record<Dish["kind"], string> = { Veg: "#4caf50", Egg: "#e0a92e", "Non-veg": "#d9705a" };

/** The mark every Indian menu uses: a dot in a square. */
function KindMark({ kind }: { kind: Dish["kind"] }) {
  return (
    <svg role="img" aria-label={kind} viewBox="0 0 14 14" className="size-3.5 shrink-0 self-center" style={{ color: MARK_COLORS[kind] }}>
      <title>{kind}</title>
      <rect x="1" y="1" width="12" height="12" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="7" cy="7" r="3" fill="currentColor" />
    </svg>
  );
}
