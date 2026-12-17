"use client";

import Image from "next/image";
import { useState } from "react";

import type { Catalog } from "@/lib/types";
import { PHOTOS } from "./photos";

/** Enough to choose from without scrolling past dozens of photos. */
const FIRST = 12;

// Shown before any trip is calculated: the destinations as photos. One tap plans that trip.
export default function StartHere({ destinations, onPick }: {
  destinations: Catalog["destinations"]; onPick: (destination: string) => void;
}) {
  const [all, setAll] = useState(false);
  return (
    <section>
      <h2 className="on-veil text-3xl">Pick a destination</h2>
      <p className="on-veil mt-2">Choose a photo to price the trip for your group.</p>
      <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3">
        {(all ? destinations : destinations.slice(0, FIRST)).map((d) => (
          <button key={d.key} type="button" onClick={() => onPick(d.key)}
            className="group relative flex aspect-[4/5] flex-col justify-end overflow-hidden print-photo bg-field p-4 text-left text-white outline-none focus-visible:ring-4 focus-visible:ring-hero-accent sm:aspect-[5/4] sm:p-5">
            {d.key in PHOTOS && (
              <Image src={`/scenes/${d.key}.jpg`} alt="" fill sizes="(min-width: 1280px) 330px, 50vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                style={{ objectPosition: PHOTOS[d.key].focus }} />
            )}
            <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
            <span className="relative text-xl font-semibold tracking-tight sm:text-2xl">{d.name}</span>
            <span className="relative text-sm text-white/85">Best in {d.recommendedDays ?? d.idealDays} days</span>
          </button>
        ))}
      </div>
      {!all && destinations.length > FIRST && (
        <button type="button" onClick={() => setAll(true)} className="on-veil mx-auto mt-5 block rounded-full border-[1.5px] border-current px-5 py-2.5 font-semibold">
          Show all {destinations.length} places
        </button>
      )}
    </section>
  );
}
