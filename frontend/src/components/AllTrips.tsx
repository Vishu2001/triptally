"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

import { api } from "@/lib/api";
import { inr } from "@/lib/format";
import { BY } from "@/lib/modes";
import { slideToPicked } from "@/lib/slideToPicked";
import { cheapest, halves } from "@/lib/tripCosts";
import type { WayThere } from "@/lib/types";
import { TRIP_CITIES, WEEKEND_PEOPLE } from "@/lib/weekendCities.mjs";
import { lineOf } from "./PriceSign";

/** One place in the list, with the cheapest way there from a city. */
export type Trip = { destination: string; name: string; nights: number; city: string; way: WayThere };
/** What the list needs to know about a place: which part of its photo to show, and what kinds of trip it's for. */
export type PlaceCard = { focus: string; kinds: string[]; region: string };

const NAMES = Object.fromEntries(TRIP_CITIES);

type Wanted = { city: string | null; kind: string | null; region: string | null };

/** The page's address holds what's picked, so a shared link opens the same list. */
const address = ({ city, kind, region }: Wanted) => {
  const q = new URLSearchParams({ ...(city && { city: city === "central" ? "delhi" : city }), ...(kind && { kind: kind.toLowerCase() }), ...(region && { in: region.toLowerCase() }) }).toString();
  return "/trips" + (q && `?${q}`);
};

// Every place and what a trip there costs, cheapest first. Until a city is picked, each has its price from a big city near it.
export default function AllTrips({ first, places, kinds, regions }: { first: Trip[]; places: Record<string, PlaceCard>; kinds: string[]; regions: string[] }) {
  const [near, setNear] = useState(first);
  /** The trips from the city that's picked. null: none is. */
  const [picked, setPicked] = useState<{ city: string; trips: Trip[] } | null>(null);
  const [city, setCity] = useState<string | null>(null);
  const [kind, setKind] = useState<string | null>(null);
  const [region, setRegion] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const latest = useRef(0);

  const from = useCallback(async (next: string | null) => {
    const ask = ++latest.current;
    setCity(next);
    setFailed(false);
    if (!next) return setPicked(null);
    const put = (answer: Awaited<ReturnType<typeof api.cityCosts>>) => {
      if (ask !== latest.current) return; // another city was picked meanwhile
      setPicked({ city: next, trips: answer.places.flatMap((p) => { const way = cheapest(p); return way ? [{ ...p, city: next, way }] : []; }) });
    };
    // The copy saved with the site is here at once. The API's answer follows: flight fares change every day.
    const copy = await api.savedCityCosts(next).catch(() => null);
    if (copy) put(copy);
    api.cityCosts(next).then(put, () => { if (!copy && ask === latest.current) setFailed(true); });
  }, []);

  // A shared link says from where, which kind and which part of India.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search), key = q.get("city") === "delhi" ? "central" : q.get("city");
    const soon = setTimeout(() => {
      setKind(kinds.find((k) => k.toLowerCase() === q.get("kind")) ?? null);
      setRegion(regions.find((r) => r.toLowerCase() === q.get("in")) ?? null);
      if (key && key in NAMES) from(key);
    });
    return () => clearTimeout(soon);
  }, [from, kinds, regions]);

  // Before a city is picked, only the fares of the places people fly to can have changed.
  useEffect(() => {
    for (const { destination, city: start } of first.filter((t) => t.way.mode === "flight")) {
      api.tripCost(destination).then((cost) => {
        const row = cost.from.find((r) => r.city === start), way = row && cheapest(row);
        if (way) setNear((trips) => trips.map((t) => (t.destination === destination ? { ...t, way } : t)));
      }, () => {});
    }
  }, [first]);

  const wanted = { city, kind, region };
  const show = (next: Wanted) => {
    window.history.replaceState(null, "", address(next));
    setKind(next.kind);
    setRegion(next.region);
    if (next.city !== city) from(next.city);
  };
  const busy = city !== null && picked?.city !== city;
  const trips = (city && picked ? picked.trips : near).filter((t) => places[t.destination] && (!kind || places[t.destination].kinds.includes(kind)) && (!region || places[t.destination].region === region))
    .sort((a, b) => a.way.perPerson - b.way.perPerson);
  return (
    <>
      <Chips label="From" picked={city} all={TRIP_CITIES} href={(key) => address({ ...wanted, city: key })} onPick={(key) => show({ ...wanted, city: key })} />
      <Chips label="For" picked={kind} all={kinds.map((k) => [k, k])} href={(key) => address({ ...wanted, kind: key })} onPick={(key) => show({ ...wanted, kind: key })} />
      <Chips label="In" picked={region} all={regions.map((r) => [r, r])} href={(key) => address({ ...wanted, region: key })} onPick={(key) => show({ ...wanted, region: key })} />
      <p className="mt-3 text-muted max-lg:text-sm">
        {city ? "Cheapest first. " : "Pick your city to see what each place costs from there. "}
        Prices are for each of {WEEKEND_PEOPLE} friends: travel, <span className="whitespace-nowrap">3-star</span> hotel, food and sightseeing.
      </p>
      {failed && (
        <div role="alert" className="paper slip mt-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
          <p className="min-w-0 flex-1 basis-60 text-lg leading-snug font-medium">Couldn&rsquo;t get the prices from {NAMES[city ?? ""]}. Check your internet and try again.</p>
          <button type="button" onClick={() => from(city)} className="btn">Try again</button>
        </div>
      )}
      <ul aria-busy={busy} className="weekends all-trips">
        {trips.map(({ destination, name, nights, city: start, way }) => (
          <li key={destination}>
            <a href={`/trips/${destination}#${lineOf(start)}`} className="paper print h-full">
              <span className="print-image"><Image src={`/scenes/${destination}.jpg`} alt="" fill sizes="(min-width: 40rem) 250px, 110px" style={{ objectPosition: places[destination].focus }} /></span>
              <span className="all-trips-name">{name}</span>
              <span className="all-trips-price"><b>{inr(way.perPerson)}</b> <small>each</small></span>
              <span className="all-trips-way">{nights} nights, {halves(way.hoursOneWay)} h {BY[way.mode]}{start !== city && ` from ${NAMES[start]}`}</span>
            </a>
          </li>
        ))}
      </ul>
      <p role="status" className="sr-only">{busy ? "Working out the prices" : `${trips.length} places`}</p>
    </>
  );
}

/** One choice in a row. They're links, so a tap counts while the page is still loading. For search engines they're all this one page: nofollow. */
function Chips({ label, picked, all, href, onPick }: { label: string; picked: string | null; all: [key: string, name: string][]; href: (key: string | null) => string; onPick: (key: string | null) => void }) {
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => slideToPicked(row.current), [picked]);
  return (
    <div ref={row} role="group" aria-label={label} className="chips all-trips-chips items-baseline">
      <span aria-hidden="true" className="mr-1 w-11 shrink-0 text-lg font-medium">{label}</span>
      {all.map(([key, name]) => {
        const next = picked === key ? null : key;
        return (
          <a key={key} href={href(next)} rel="nofollow" aria-current={picked === key || undefined} className="chip inline-flex items-center" onClick={(e) => {
            if (e.ctrlKey || e.metaKey || e.shiftKey) return; // a new tab
            e.preventDefault();
            onPick(next);
          }}>{name}</a>
        );
      })}
    </div>
  );
}
