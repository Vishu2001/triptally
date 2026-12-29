"use client";

import { useEffect, useState } from "react";

import { findStarts, starts, townValue } from "@/lib/starts";
import { loadTowns, type Town } from "@/lib/towns";
import { HERE, TOWN, type Catalog } from "@/lib/types";
import PlacePicker, { type PlaceRow } from "./PlacePicker";

const HERE_ROW: PlaceRow = { value: HERE, label: "Use my current location", icon: "pin", top: true };

/** asked: opened because a trip was asked for before there was a place to start it from. */
export type StartList = "closed" | "open" | "asked";

// Where the trip starts: the main cities to scroll through, and every town of India to search for.
export default function StartPicker({ catalog, value, town, area, locating, list, chip, onList, onPick }: {
  catalog: Catalog; value: string; town?: Town; area?: string; locating: boolean; list: StartList; chip?: { picked: boolean };
  onList: (list: StartList) => void; onPick: (value: string, town?: Town) => void;
}) {
  const open = list !== "closed";
  const [towns, setTowns] = useState<Town[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!open || towns) return;
    let gone = false;
    loadTowns().then((t) => { if (!gone) setTowns(t); }, () => { if (!gone) setFailed(true); });
    return () => { gone = true; };
  }, [open, towns]);

  // Once found, "From" names where they are (with a pin), not the button they pressed to find it.
  const label = value === HERE ? (locating ? null : area ?? town?.name ?? "Your current location") : value === TOWN ? town?.name : starts(catalog).find((s) => s.value === value)?.label;
  const picked = value === TOWN && town ? townValue(town) : value;

  /** The page comes without the cities (app/page.tsx): on a slow phone the list can be opened before they're here. */
  const early = catalog.cities.length === 0;

  function rows(typed: string) {
    if (!typed) {
      if (early) return { rows: [HERE_ROW], message: "Getting the cities…" };
      const all: PlaceRow[] = starts(catalog).filter((s) => !s.hidden || s.value === value); // one of Delhi's areas, once picked, stays visible
      const mine = value === TOWN && town ? [{ value: picked, label: town.name, note: town.state }] : [];
      return { rows: [HERE_ROW, ...mine, ...all.map(({ value, label }) => ({ value, label }))] };
    }
    const found = findStarts(catalog, towns ?? [], typed);
    if (found.length) return { rows: found.map(({ value, label, note }) => ({ value, label, note })) };
    return {
      rows: [HERE_ROW],
      message: towns && !early ? "No town by that name. Check the spelling, try a bigger town nearby, or:"
        : failed ? "Couldn’t load the smaller towns. Try the nearest city, or:" : "Looking…",
    };
  }

  function pick(v: string, typed: string) {
    const found = typed ? findStarts(catalog, towns ?? [], typed).find((f) => f.value === v)?.town : undefined;
    if (found) onPick(TOWN, found);
    else if (v !== picked || value === HERE) onPick(v);
  }

  return (
    <PlacePicker id="start" end="From" label={label ?? null} labelIcon={value === HERE && !locating ? "pin" : undefined}
      hint={locating ? "Finding your location…" : chip ? "Any city" : "Choose your city"} value={picked} chip={chip}
      open={open} onOpen={(o) => onList(o ? "open" : "closed")} title="Where do you start from?" searchLabel="Search any city or town"
      lead={list === "asked" ? "First, where are you starting from?" : undefined} rows={rows} onPick={pick} />
  );
}
