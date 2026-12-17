import Image from "next/image";

import { inr } from "@/lib/format";
import { hasChildren, party } from "@/lib/party";
import type { Group, Suggestion } from "@/lib/types";

// "Help me choose" results: ranked destinations with their best-value price per person.
export default function Suggestions({ list, group, days, when, onPick }: {
  list: Suggestion[]; group: Group; days: number; when: string; onPick: (destination: string) => void;
}) {
  if (list.length === 0) {
    return <p className="paper slip">Nothing fits in {days} days. Try adding a day or two.</p>;
  }
  return (
    <section>
      <h2 className="on-veil text-3xl">Places that fit your trip</h2>
      <p className="on-veil mt-2">{`For ${hasChildren(group) ? party(group) : `${group.people} traveller${group.people > 1 ? "s" : ""}`}, ${days} days${when ? ` (${when})` : ""}, ranked by fit and price.`}</p>
      <div className="mt-5 grid gap-5 sm:grid-cols-2 2xl:grid-cols-4">
        {list.map((s) => (
          <div key={s.key} className="flex flex-col paper rounded-[3px] bg-field p-2.5 shadow-xl shadow-black/40">
            <div className="relative aspect-[16/10]">
              <Image src={`/scenes/${s.key}.jpg`} alt="" fill sizes="(min-width: 640px) 300px, 100vw" className="object-cover" />
            </div>
            <div className="flex flex-1 flex-col px-2 pt-4 pb-2">
              <h3 className="text-xl font-bold">{s.name}</h3>
              <p className="text-sm text-muted">{s.state}</p>
              <p className="mt-2"><b className="text-xl font-semibold">{inr(s.perPerson)}</b> <small className="text-muted">/ {hasChildren(group) ? "adult" : "person"} by {s.via.toLowerCase()}</small></p>
              <p className="mt-2 mb-4 flex-1 text-sm text-muted">
                {s.reasons.join(" · ") || "A solid option"}<br />Best season: {s.bestMonths}
              </p>
              <button type="button" onClick={() => onPick(s.key)} className="rounded-full bg-ink py-2.5 font-semibold text-sand transition hover:bg-white">
                Plan this trip →
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
