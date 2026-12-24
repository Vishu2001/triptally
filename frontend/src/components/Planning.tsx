"use client";

import { useEffect, useState } from "react";

import { tripSpan } from "@/lib/dates";
import { STAY_PHOTOS } from "@/lib/format";
import { hasChildren, party, shareLabel } from "@/lib/party";
import type { TripForm } from "@/lib/types";
import Photo, { type PhotoName } from "./Photo";
import { Counting, countTime } from "./Tally";
import { Info, PassHead } from "./TripTicket";

/** The time between two strokes. */
const PACE = 500;
/** One count. A new trip waits at least this long, so it can be seen (Planner.tsx). */
export const PLANNING_TIME = countTime(PACE);
/** The answer is nearly always here by now. After twice as long it can be asked for again: sooner is no use (see app/layout.tsx). */
const LATE = 5500;

type Props = {
  form: TripForm;
  /** The travel style's name, e.g. "Comfort". */
  tier: string;
  /** null: nothing is picked yet, and it's looking for places to suggest. */
  place: string | null;
  /** Ask once more, when there's still no answer. */
  onRetry: () => void;
};

// Shown while a new trip is worked out, on the same paper as the ticket that takes its place: filled in with what's
// known already, blank where it isn't. What a trip costs lights up one by one, and each adds a stroke to the tally.
export default function Planning({ form, tier, place, onRetry }: Props) {
  const [late, setLate] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setLate((n) => n + 1), LATE);
    return () => clearInterval(timer);
  }, []);

  const steps: [PhotoName, string][] = [
    place === null ? ["sights", "Places"] : [form.mode === "any" ? "train" : form.mode, "Travel"],
    [STAY_PHOTOS[tier] ?? "hotel", "Stay"],
    ["food", "Food"],
    place === null ? ["train", "Travel"] : ["sights", "Sights"],
    ["money", form.people > 1 ? "Split" : "Total"],
  ];
  const tally = <Counting pace={PACE} rest={2000} className="h-full" />;

  return (
    <section className="paper trip-ticket" data-counting={place === null ? "places" : "trip"}>
      {/* The ₹ sign is in a font file of its own: asked for now, it's here when the prices are. */}
      <span aria-hidden="true" className="sr-only">₹</span>
      <p role="status" className="sr-only">{late > 1 && "Still doing the maths. You can try again."}</p>
      <div className="pass">
        <PassHead title={late ? "Still doing the maths" : "Doing the maths"}>
          {late > 1 ? (
            <button type="button" onClick={() => { setLate(0); onRetry(); }} className="-my-1.5 min-h-9 rounded-full bg-white px-3 text-brand">Try again</button>
          ) : form.startDate && tripSpan(form.startDate, form.days)}
        </PassHead>
        <div className="ticket-view">
          <ol aria-hidden="true" className="counting" style={{ "--pace": `${PACE}ms` } as React.CSSProperties}>
            {steps.map(([photo, label], n) => (
              <li key={label} style={{ "--n": n } as React.CSSProperties}>
                <span className="counting-photo"><Photo name={photo} className="size-full" /></span>
                {label}
              </li>
            ))}
          </ol>
          {place === null && <div className="mx-auto mt-5 h-12">{tally}</div>}
        </div>
      </div>
      {place !== null && (
        <>
          <div className="stub">
            <div>
              <p className="text-sm font-medium text-muted">{shareLabel(form)}</p>
              <div className="mt-1 h-[3.35rem]">{tally}</div>
              {form.people > 1 && <Blank className="mt-3 w-36" />}
            </div>
            <div className="barcode" aria-hidden="true" />
          </div>
          <dl className="facts">
            <Info label="One way" value={<Blank className="w-16" />} />
            <Info label="Trip" value={`${form.days} days`} />
            <Info label="Seat" value={<Blank className="w-24" />} />
            <Info label="Travellers" value={hasChildren(form) ? party(form) : String(form.people)} />
          </dl>
        </>
      )}
    </section>
  );
}

/** Not known yet. */
const Blank = ({ className }: { className: string }) => (
  <span aria-hidden="true" className={`block h-3.5 rounded-[3px] bg-ink/10 ${className}`} />
);
