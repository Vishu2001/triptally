"use client";

import { useEffect, useRef, useState } from "react";

import { api, type Start } from "@/lib/api";
import { areaAt } from "@/lib/areas";
import { locate } from "@/lib/location";
import { slideToPicked } from "@/lib/slideToPicked";
import { cityStart } from "@/lib/start";
import type { Town } from "@/lib/towns";
import { HERE, TOWN, type Catalog } from "@/lib/types";
import StartPicker, { type StartList } from "./StartPicker";

const NO_PLACES: Catalog = { zones: [], cities: [], tiers: [], destinations: [], vibes: [], pricesCheckedOn: "", flightFaresCheckedOn: null };

// Where the trips on a page start: a button for each big city, and a list of every other city and town behind the first one.
export default function FromCity({ cities, start, name, href, ownPages = false, onPick }: {
  cities: [key: string, name: string][];
  start: Start | null;
  /** What the API calls a start that has no button. */
  name: string | null;
  href: (start: Start | null) => string;
  /** Each city has a page of its own. Otherwise they're all one page to a search engine. */
  ownPages?: boolean;
  onPick: (start: Start | null) => void;
}) {
  const [list, setList] = useState<StartList>("closed");
  const [catalog, setCatalog] = useState(NO_PLACES);
  const [locating, setLocating] = useState(false);
  const [message, setMessage] = useState("");
  const open = list !== "closed";
  useEffect(() => {
    if (open && !catalog.cities.length) api.savedCatalog().catch(() => api.catalog()).then(setCatalog, () => {});
  }, [open, catalog]);

  const buttons = cities.map(([key, label]) => ({ zone: cityStart(key).zone, label }));
  const button = buttons.some((b) => b.zone === start?.zone);
  async function pick(zone: string, town?: Town) {
    setMessage("");
    if (zone !== HERE) return onPick({ zone, town });
    setLocating(true);
    try {
      const here = await locate();
      const found = (await areaAt(here.lat, here.lng, here.within))?.town;
      if (found) onPick(found.start ? { zone: found.start } : { zone: TOWN, town: found });
      else setMessage("We couldn’t find a town near you. Pick one from the list.");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Couldn’t find you. Pick a city or town.");
    }
    setLocating(false);
  }

  // Until the list of cities is here, a city from a shared link has the name the API gave it.
  const zone = start?.zone ?? "";
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => slideToPicked(row.current, ".chip:is([aria-current=true], [data-picked=true])"), [zone]);
  const town = start?.town ?? (catalog === NO_PLACES && start && !button && name ? { name, state: "", lat: 0, lng: 0, also: [] } : undefined);
  return (
    <div>
      <div ref={row} role="group" aria-label="From" className="chips items-baseline">
        <span aria-hidden="true" className="mr-1 text-lg font-medium">From</span>
        <StartPicker catalog={catalog} value={locating ? HERE : !start || button ? "" : town ? TOWN : zone} town={town} locating={locating}
          list={list} chip={{ picked: start !== null && !button }} onList={setList} onPick={pick} />
        {buttons.map((b) => {
          const picked = zone === b.zone, next = picked ? null : { zone: b.zone };
          // Links, so a tap counts while the page is still loading.
          return (
            <a key={b.zone} href={href(next)} rel={ownPages ? undefined : "nofollow"} aria-current={picked || undefined} className="chip inline-flex items-center" onClick={(e) => {
              if (e.ctrlKey || e.metaKey || e.shiftKey) return; // a new tab
              e.preventDefault();
              onPick(next);
            }}>{b.label}</a>
          );
        })}
      </div>
      {message && <p role="alert" className="mt-2 font-medium text-coral">{message}</p>}
    </div>
  );
}
