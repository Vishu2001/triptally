"use client";

import Image from "next/image";
import { useState } from "react";

import type { Catalog } from "@/lib/types";
import { PHOTOS } from "./photos";

/** On a laptop: enough to choose from beside the form, with the rest one tap away. A phone swipes through them all. */
const FIRST = 6;

// Shown before any trip is calculated: the destinations as photos. One tap plans that trip.
export default function StartHere({ destinations, onPick }: {
  destinations: Catalog["destinations"]; onPick: (destination: string) => void;
}) {
  const [all, setAll] = useState(false);
  return (
    <section>
      <h2 className="on-veil text-2xl lg:text-3xl">Pick a destination</h2>
      <p className="on-veil mt-1 text-sm lg:mt-2 lg:text-base">
        <span className="lg:hidden">Swipe to see all {destinations.length} places →</span>
        <span className="max-lg:hidden">Choose a photo to price the trip for your group.</span>
      </p>
      {/* A phone: one row to swipe. A laptop: a short grid beside the form. */}
      <div className="-mx-3 mt-3 flex snap-x snap-mandatory scroll-px-3 gap-3 overflow-x-auto px-3 pb-2 [scrollbar-width:none] sm:-mx-5 sm:scroll-px-5 sm:px-5 lg:mx-0 lg:mt-5 lg:grid lg:snap-none lg:grid-cols-3 lg:gap-4 lg:overflow-visible lg:px-0 lg:pb-0">
        {destinations.map((d, i) => (
          <button key={d.key} type="button" onClick={() => onPick(d.key)}
            className={`group relative flex aspect-[3/2] w-[min(70vw,16rem)] shrink-0 snap-start flex-col justify-end overflow-hidden print-photo bg-field p-3 text-left text-white outline-none focus-visible:ring-4 focus-visible:ring-hero-accent lg:w-auto lg:p-4 ${!all && i >= FIRST ? "lg:hidden" : ""}`}>
            {d.key in PHOTOS && (
              <Image src={`/scenes/${d.key}.jpg`} alt="" fill sizes="(min-width: 1024px) 330px, 70vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                style={{ objectPosition: PHOTOS[d.key].focus }} />
            )}
            <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
            <span className="relative text-lg font-semibold tracking-tight lg:text-xl">{d.name}</span>
            <span className="relative text-sm text-white/85">Best in {d.recommendedDays ?? d.idealDays} days</span>
          </button>
        ))}
      </div>
      {!all && destinations.length > FIRST && (
        <button type="button" onClick={() => setAll(true)} className="on-veil mx-auto mt-5 rounded-full border-[1.5px] border-current px-5 py-2.5 font-semibold max-lg:hidden lg:block">
          Show all {destinations.length} places
        </button>
      )}
    </section>
  );
}
