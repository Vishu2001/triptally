"use client";

import Image from "next/image";
import { useState } from "react";

import type { Catalog } from "@/lib/types";
import { PHOTOS } from "./photos";

/** Enough to choose from without scrolling past dozens of photos; the rest are one tap away. */
const FIRST = 6;

// Shown before any trip is calculated: the destinations as photos. One tap plans that trip.
export default function StartHere({ destinations, onPick }: {
  destinations: Catalog["destinations"]; onPick: (destination: string) => void;
}) {
  const [all, setAll] = useState(false);
  return (
    // min-w-0: inside the page's grid, a wide child would otherwise widen the whole page.
    <section className="min-w-0">
      <h2 className="on-veil text-2xl lg:text-3xl">Pick a destination</h2>
      <p className="on-veil mt-1 text-sm lg:mt-2 lg:text-base">
        Choose a photo to price the trip for your group.
      </p>
      {/* Small photos: two across on a phone, three beside the form on a laptop. */}
      <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:mt-5 lg:gap-4">
        {destinations.map((d, i) => (
          <button key={d.key} type="button" onClick={() => onPick(d.key)}
            className={`group relative flex aspect-[3/2] flex-col justify-end overflow-hidden print-photo bg-field p-2.5 text-left text-white outline-none focus-visible:ring-4 focus-visible:ring-hero-accent lg:p-4 ${!all && i >= FIRST ? "hidden" : ""}`}>
            {d.key in PHOTOS && (
              <Image src={`/scenes/${d.key}.jpg`} alt="" fill sizes="(min-width: 1024px) 330px, (min-width: 640px) 33vw, 50vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                style={{ objectPosition: PHOTOS[d.key].focus }} />
            )}
            <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
            <span className="relative text-base font-semibold leading-tight tracking-tight lg:text-xl">{d.name}</span>
            <span className="relative text-xs text-white/85 lg:text-sm">Best in {d.recommendedDays ?? d.idealDays} days</span>
          </button>
        ))}
      </div>
      {!all && destinations.length > FIRST && (
        <button type="button" onClick={() => setAll(true)} className="on-veil mx-auto mt-4 block rounded-full border-[1.5px] border-current px-5 py-2.5 font-semibold lg:mt-5">
          Show all {destinations.length} places
        </button>
      )}
    </section>
  );
}
