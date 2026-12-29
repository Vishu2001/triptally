"use client";

import { useState } from "react";

import { DESTINATION_ALSO } from "@/lib/places";
import { match } from "@/lib/search";
import type { Catalog } from "@/lib/types";
import PlacePicker, { type PlaceRow } from "./PlacePicker";

/** Not places: the first lets the planner choose, the second opens the box to ask for one. */
const ANY = "any", MISSING = "missing";
const ANY_ROW: PlaceRow = { value: ANY, label: "Not sure, help me choose", icon: "sign", top: true };

/** Beside its name in the list, unless that says it all: Delhi. */
const stateOf = ({ name, state }: Catalog["destinations"][number]) => (state === name ? undefined : state);

// Where the trip goes: "" means "not sure, suggest for me".
export default function DestinationPicker({ catalog, value, onPick, onMissing }: {
  catalog: Catalog; value: string; onPick: (destination: string) => void; onMissing: (name: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const label = value === "" ? "Help me choose" : catalog.destinations.find((d) => d.key === value)?.name;

  function rows(typed: string): { rows: PlaceRow[]; message?: string } {
    const all = [...catalog.destinations].sort((a, b) => a.name.localeCompare(b.name));
    if (!typed) return { rows: [ANY_ROW, ...all.map((d) => ({ value: d.key, label: d.name, note: stateOf(d), photo: d.key })), { value: MISSING, label: "My place isn’t listed…", icon: "search" }] };
    const found = all.flatMap((d) => {
      const m = match({ name: d.name, also: [...(DESTINATION_ALSO[d.key] ?? []), d.state ?? ""] }, typed);
      return m ? [{ rank: m.rank, value: d.key, label: d.name, photo: d.key, note: m.also || stateOf(d) }] : [];
    });
    const spelled = found.filter((f) => f.rank < 3);
    if (found.length) return { rows: (spelled.length ? spelled : found).sort((a, b) => a.rank - b.rank).map(({ value, label, photo, note }) => ({ value, label, photo, note })) };
    return { rows: [{ value: MISSING, label: `Ask us to add “${typed}”`, icon: "search" }, { ...ANY_ROW, top: false }], message: "We don’t plan trips there yet." };
  }

  return (
    <PlacePicker end="To" label={label ?? null} hint="Choose a place" value={value === "" ? ANY : value} open={open} onOpen={setOpen}
      title="Where do you want to go?" searchLabel="Search a place" rows={rows}
      onPick={(v, typed) => (v === MISSING ? onMissing(typed) : onPick(v === ANY ? "" : v))} />
  );
}
