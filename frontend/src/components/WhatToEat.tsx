"use client";

import { useEffect, useRef, useState } from "react";

import { track } from "@/lib/analytics";
import { dishesOf, mapUrl, type Dish } from "@/lib/food";
import { photoUrl, type DayPhoto, type PlacePhoto } from "@/lib/placePhotos";
import { useSeen } from "@/lib/useSeen";
import Card from "./Card";
import Icon from "./Icon";
import PlaceViewer from "./PlaceViewer";

/** Enough to read at a glance; the rest are one tap away. */
const FIRST = 4;

// The local dishes worth trying, and where. Shown only for destinations we've written it for.
// Each dish is one short row; tapping it opens the full note and the places to try it,
// and tapping its photo shows the photos large.
export default function WhatToEat({ destination }: { destination: { key: string; name: string } }) {
  const dishes = dishesOf(destination.key);
  const list = useRef<HTMLDivElement>(null);
  // One more than that isn't worth a button.
  const [all, setAll] = useState(dishes.length <= FIRST + 1);
  const [viewing, setViewing] = useState<DayPhoto[] | null>(null);

  // Counted once per destination, when the list is really on screen.
  const seen = useSeen(list);
  useEffect(() => {
    if (seen) track("food_view", { place: destination.name });
  }, [seen, destination.name]);

  if (dishes.length === 0) return null;

  return (
    <Card id="food" title="What to eat" subtitle="Local dishes and places known for them. Prices are a guide.">
      {/* Two independent columns on wider screens, so opening one dish never stretches the one beside it.
          On phones the columns dissolve (display: contents) and `order` keeps the dishes in their usual order. */}
      <div ref={list} className="grid grid-cols-1 @2xl:grid-cols-2 @2xl:items-start @2xl:gap-x-10">
        {columns(all ? dishes : dishes.slice(0, FIRST)).map((column, c) => (
          <ul key={c} className="contents @2xl:block @2xl:min-w-0">
            {column.map((d, i) => (
              <li key={d.name} style={{ order: i * 2 + c }} className="flex min-w-0 items-start gap-3.5 border-t border-line py-3">
                {d.photos && <DishPhoto dish={d} photos={d.photos} onView={setViewing} />}
                <details className="group min-w-0 flex-1">
                  <summary className="flex min-h-11 cursor-pointer list-none items-start gap-2 [&::-webkit-details-marker]:hidden">
                    <span className="min-w-0 flex-1">
                      <span className="block sm:flex sm:flex-wrap sm:items-baseline sm:justify-between sm:gap-x-3">
                        <h3 className="flex min-w-0 items-baseline gap-2"><KindMark kind={d.kind} />{d.name}</h3>
                        {d.price && <span className="text-sm text-muted">{d.price}</span>}
                      </span>
                      <span className="mt-1 line-clamp-2 text-sm leading-snug text-muted group-open:hidden">{d.about}</span>
                    </span>
                    <Icon name="next" className="mt-0.5 size-4 rotate-90 text-muted transition group-open:-rotate-90" />
                  </summary>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{d.about}</p>
                  {d.eateries.length > 0 && (
                    <>
                      <p className="mt-3 text-sm font-medium">Where to try it</p>
                      <ul>
                        {d.eateries.map((e) => (
                          <li key={e.name}>
                            <a href={mapUrl(e, destination.name)} target="_blank" rel="noopener noreferrer"
                              onClick={() => track("food_tap", { eatery: e.name, dish: d.name, place: destination.name })}
                              className="group/link flex min-h-11 flex-col justify-center py-1 leading-snug">
                              <span className="link-out">{e.name}<Icon name="out" className="size-4" /></span>
                              <span className="text-xs text-muted">{e.area}</span>
                            </a>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </details>
              </li>
            ))}
          </ul>
        ))}
      </div>
      {!all && <button type="button" onClick={() => setAll(true)} className="btn btn-quiet mx-auto mt-2 flex">Show all {dishes.length} dishes</button>}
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
      aria-label={`View ${photos.length} ${photos.length === 1 ? "photo" : "photos"} of ${dish.name}`} className="thumb aspect-square w-21">
      {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP */}
      <img src={photoUrl(photos[0], "thumb")} alt="" loading="lazy" width={200} height={150} />
      <span className="thumb-count"><Icon name="camera" className="size-3.5" />{photos.length}</span>
    </button>
  );
}

const MARK_COLORS: Record<Dish["kind"], string> = { Veg: "#4caf50", Egg: "#e0a92e", "Non-veg": "#d9705a" };

/** The mark every Indian menu uses: a dot in a square. */
function KindMark({ kind }: { kind: Dish["kind"] }) {
  return (
    <svg role="img" aria-label={kind} viewBox="0 0 14 14" className="size-3.5 shrink-0 translate-y-0.5" style={{ color: MARK_COLORS[kind] }}>
      <title>{kind}</title>
      <rect x="1" y="1" width="12" height="12" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="7" cy="7" r="3" fill="currentColor" />
    </svg>
  );
}
