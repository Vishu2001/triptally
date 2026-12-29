"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type SyntheticEvent } from "react";

import { HOOKS, KINDS } from "@/lib/places";
import type { Catalog } from "@/lib/types";
import Icon from "./Icon";
import { PHOTOS } from "./photos";

/** Enough to choose from without scrolling past dozens of photos; the rest are one tap away. */
const FIRST = 8;

/** On a phone the row of chips slides sideways: the one in use comes fully into view. */
const showAll = (event: SyntheticEvent<HTMLElement>) => event.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" });

// Shown before any trip is calculated: the places as printed photos, by the kind of trip. One tap plans that trip.
export default function StartHere({ destinations, onPick }: {
  destinations: Catalog["destinations"]; onPick: (destination: string) => void;
}) {
  const [kind, setKind] = useState<string | null>(null);
  const [all, setAll] = useState(false);
  const wanted = KINDS.find((k) => k.name === kind)?.places;
  const places = wanted ? wanted.flatMap((key) => destinations.find((d) => d.key === key) ?? []) : destinations;
  const shown = all ? places : places.slice(0, FIRST);

  return (
    // min-w-0: inside the page's grid, a wide child would otherwise widen the whole page.
    <section className="start-here min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-x-6">
        <h2 className="text-[1.65rem] lg:text-3xl">Or start with a place</h2>
        <nav aria-label="Trip ideas" className="idea-links">
          <Link href="/budget-trips"><Icon name="money" />Trips by budget</Link>
          <Link href="/vote"><Icon name="users" />Vote with friends</Link>
          <Link href="/trips"><Icon name="sign" />Trips from your city</Link>
          <Link href="/long-weekends-2027"><Icon name="calendar" />Long weekends 2027</Link>
        </nav>
      </div>
      <div role="group" aria-label="Kind of trip" className="chips mt-2">
        {[null, ...KINDS.map((k) => k.name)].map((name) => (
          <button key={name ?? "all"} type="button" aria-pressed={kind === name} onFocus={showAll} onClick={(e) => { showAll(e); setKind(name); setAll(false); }} className="chip">
            {name ?? "All"}
          </button>
        ))}
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:gap-4 xl:grid-cols-4">
        {shown.map((d) => (
          <button key={d.key} type="button" onClick={() => onPick(d.key)} className="paper print">
            <span className="print-image">
              <Image src={`/scenes/${d.key}.jpg`} alt="" fill sizes="(min-width: 1280px) 230px, (min-width: 640px) 33vw, 50vw" style={{ objectPosition: PHOTOS[d.key].focus }} />
            </span>
            <span className="text-lg leading-tight font-semibold">{d.name}</span>
            <span className="mt-1 text-sm leading-tight text-muted">{HOOKS[d.key] ?? `Best in ${d.recommendedDays ?? d.idealDays} days`}</span>
          </button>
        ))}
      </div>
      {shown.length < places.length && (
        <button type="button" onClick={() => setAll(true)} className="btn btn-quiet mx-auto mt-6 flex">Show all {places.length} places</button>
      )}
    </section>
  );
}
