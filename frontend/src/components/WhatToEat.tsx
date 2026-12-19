"use client";

import { useEffect, useRef, useState } from "react";

import { track } from "@/lib/analytics";
import { dishesOf, mapUrl, type Dish } from "@/lib/food";
import { photoUrl, type DayPhoto, type PlacePhoto } from "@/lib/placePhotos";
import Card from "./Card";
import Icon from "./Icon";
import PlaceViewer from "./PlaceViewer";

/** Enough to read at a glance; the rest are one tap away. */
const FIRST = 3;

// The local dishes worth trying, and where. Shown only for destinations we've written it for.
// Each dish is one short row; tapping it opens the full note and the places to try it,
// and tapping its photo shows the photos large.
export default function WhatToEat({ destination }: { destination: { key: string; name: string } }) {
  const dishes = dishesOf(destination.key);
  const list = useRef<HTMLDivElement>(null);
  const [all, setAll] = useState(false);
  const [viewing, setViewing] = useState<DayPhoto[] | null>(null);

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
      {/* Two independent columns on wider screens, so opening one dish never stretches the one beside it.
          On phones the columns dissolve (display: contents) and `order` keeps the dishes in their usual order. */}
      <div ref={list} className="grid grid-cols-1 sm:grid-cols-2 sm:items-start sm:gap-x-10">
        {columns(all ? dishes : dishes.slice(0, FIRST)).map((column, c) => (
          <ul key={c} className="contents sm:block sm:min-w-0">
            {column.map((d, i) => (
              <li key={d.name} style={{ order: i * 2 + c }} className="flex min-w-0 items-start gap-3 border-t border-white/15">
                {d.photos && <DishPhoto dish={d} photos={d.photos} onView={setViewing} />}
                <details className="group min-w-0 flex-1">
                  <summary className="flex cursor-pointer list-none items-start gap-3 py-3 [&::-webkit-details-marker]:hidden">
                    <KindMark kind={d.kind} />
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                        <h3 className="min-w-0 font-semibold">{d.name}</h3>
                        {d.price && <span className="text-sm text-muted">{d.price}</span>}
                      </span>
                      <span className="mt-0.5 block truncate text-sm text-muted group-open:hidden">{d.about}</span>
                    </span>
                    <svg aria-hidden viewBox="0 0 20 20" className="mt-0.5 size-5 shrink-0 text-muted transition-transform group-open:rotate-180">
                      <path d="m5 8 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </summary>
                  <div className="pb-3.5 pl-6.5">
                    <p className="text-sm leading-relaxed text-muted">{d.about}</p>
                    {d.eateries.length > 0 && (
                      <>
                        <p className="mt-3 text-xs font-semibold tracking-wide text-muted uppercase">Where to try</p>
                        <ul className="mt-1">
                          {d.eateries.map((e) => (
                            <li key={e.name}>
                              <a href={mapUrl(e, destination.name)} target="_blank" rel="noopener noreferrer"
                                onClick={() => track("food_tap", { eatery: e.name, dish: d.name, place: destination.name })}
                                className="block py-1.5 text-sm leading-snug hover:underline">
                                <span className="font-semibold text-hero-accent">{e.name} ↗</span>
                                <span className="block text-xs text-muted">{e.area}</span>
                              </a>
                            </li>
                          ))}
                        </ul>
                      </>
                    )}
                  </div>
                </details>
              </li>
            ))}
          </ul>
        ))}
      </div>
      {!all && dishes.length > FIRST && (
        <button type="button" onClick={() => setAll(true)}
          className="mt-1 w-full rounded-xl border border-white/15 py-2.5 text-sm font-semibold hover:bg-white/5">
          Show all {dishes.length} dishes
        </button>
      )}
      {viewing && <PlaceViewer photos={viewing} destination={destination.name} onClose={() => setViewing(null)} />}
    </Card>
  );
}

/** Deals dishes into two columns, left then right, so the rows read across like a grid. */
function columns(dishes: Dish[]): [Dish[], Dish[]] {
  return [dishes.filter((_, i) => i % 2 === 0), dishes.filter((_, i) => i % 2 === 1)];
}

/** Small, like a stop's in the day plan. Tap to see it large. */
function DishPhoto({ dish, photos, onView }: { dish: Dish; photos: PlacePhoto[]; onView: (photos: DayPhoto[]) => void }) {
  return (
    <button type="button" onClick={() => onView(photos.map((p) => ({ ...p, place: dish.name })))} aria-haspopup="dialog"
      aria-label={`View ${photos.length} ${photos.length === 1 ? "photo" : "photos"} of ${dish.name}`}
      className="relative mt-3 aspect-[4/3] w-17 shrink-0 overflow-hidden rounded-lg bg-field">
      {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP */}
      <img src={photoUrl(photos[0], "thumb")} alt="" loading="lazy" width={200} height={150} className="size-full object-cover" />
      <span className="absolute right-0.5 bottom-0.5 flex items-center gap-0.5 rounded bg-black/80 px-1 text-[0.6875rem] font-semibold text-white">
        <Icon name="camera" className="size-3" />{photos.length}
      </span>
    </button>
  );
}

const MARK_COLORS: Record<Dish["kind"], string> = { Veg: "#4caf50", Egg: "#e0a92e", "Non-veg": "#d9705a" };

/** The mark every Indian menu uses: a dot in a square. */
function KindMark({ kind }: { kind: Dish["kind"] }) {
  return (
    <svg role="img" aria-label={kind} viewBox="0 0 14 14" className="mt-1 size-3.5 shrink-0" style={{ color: MARK_COLORS[kind] }}>
      <title>{kind}</title>
      <rect x="1" y="1" width="12" height="12" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="7" cy="7" r="3" fill="currentColor" />
    </svg>
  );
}
