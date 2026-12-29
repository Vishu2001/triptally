import Image from "next/image";

import { tripSpan } from "@/lib/dates";
import { inr, joined } from "@/lib/format";
import { BY } from "@/lib/modes";
import { hasChildren, people } from "@/lib/party";
import { halves } from "@/lib/tripCosts";
import type { Group, Mode, Suggestion } from "@/lib/types";
import { PHOTOS } from "./photos";
import { DatesButton } from "./TravelDates";

// "Help me choose" results: the places that fit, as prints with their price per person. One tap plans that trip, going there the same way.
export default function Suggestions({ list, group, days, start, budgets, onPick }: {
  list: Suggestion[]; group: Group; days: number; start: string; /** The page with every place by budget, for this trip. */ budgets: string; onPick: (destination: string, mode: Mode) => void;
}) {
  if (list.length === 0) {
    return <p className="paper slip">Nothing fits in {days} days. Try adding a day or two, or <a href={budgets} className="font-medium underline underline-offset-2">see every place by budget</a>.</p>;
  }
  return (
    <section aria-labelledby="fits">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div>
          <h2 id="fits" className="text-[1.65rem] lg:text-3xl">Places that fit your trip</h2>
          <p className="mt-2 text-muted">{`For ${people(group.people)}, ${start ? tripSpan(start, days) : `${days} days`}, ranked by fit and price.`}</p>
        </div>
        <DatesButton picked={start !== ""} className="max-sm:w-full" />
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3 lg:gap-4 xl:grid-cols-4">
        {list.map((s) => (
          <button key={s.key} type="button" onClick={() => onPick(s.key, s.mode)} className="paper print">
            <span className="print-image">
              <Image src={`/scenes/${s.key}.jpg`} alt="" fill sizes="(min-width: 1280px) 230px, 50vw" style={{ objectPosition: PHOTOS[s.key].focus }} />
            </span>
            <span className="text-lg leading-tight font-semibold">{s.name}</span>
            <span className="mt-1 text-sm leading-tight text-muted">{s.state}</span>
            <span className="mt-2.5 leading-tight">
              <b className="block text-[1.6rem] leading-none font-semibold">{inr(s.perPerson)}</b>
              <span className="text-sm text-muted">{hasChildren(group) ? "per adult" : "each"}, {halves(s.hoursOneWay)} h {BY[s.mode]}</span>
            </span>
            <span className="mt-2.5 mb-3 flex-1 text-sm leading-snug">{[...s.reasons, `Best in ${joined(s.bestMonths)}`].map((r) => <span key={r} className="block">{r}</span>)}</span>
            <span className="btn px-2!">Plan this trip</span>
          </button>
        ))}
      </div>
      <a href={budgets} className="btn btn-quiet mx-auto mt-6 flex w-fit">See every place by budget</a>
    </section>
  );
}
