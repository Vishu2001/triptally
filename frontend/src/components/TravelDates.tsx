"use client";

import { useState } from "react";

import { addDays, daysBetween, isPlannable, plannableDays } from "@/lib/dates";
import Icon from "./Icon";

/** The "from" field's id, so the banner beside the result can send the traveller here. */
export const FROM_DATE_ID = "travel-from";

const MIN_DAYS = 2;
const MAX_DAYS = 15;

// Optional travel dates, folded into one line until wanted: from when to when. The trip's length lives in one place (days), so the
// "to" date is worked out from it, and picking another "to" date changes the number of days.
export default function TravelDates({ start, days, onChange }: {
  start: string; days: number; onChange: (start: string, days: number) => void;
}) {
  const { min, max } = plannableDays();
  const end = start && addDays(start, days - 1);

  function pickEnd(to: string) {
    if (!to) return onChange("", days);
    // Only "to" filled in: count back from it.
    if (!start) return onChange(addDays(to, 1 - days), days);
    onChange(start, daysBetween(start, to) + 1);
  }

  return (
    <details className="group mt-2 sm:mt-3" open={start !== "" || undefined}>
      {/* A box like Days and Travellers beside it, so it reads as part of the form and not as small print. */}
      <summary className="entry flex cursor-pointer list-none items-center gap-3 px-3 py-2.5 group-open:hidden [&::-webkit-details-marker]:hidden">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-soft">
          <Icon name="calendarPlus" className="size-6 text-hero-accent" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[1.0625rem] leading-snug font-bold">Add travel dates</span>
          <span className="block text-xs leading-snug text-muted">Optional · prices change by date</span>
        </span>
        <span className="flex shrink-0 items-center text-sm font-semibold text-hero-accent">Add <Icon name="next" className="size-4" /></span>
      </summary>
      <div className="grid gap-x-4 gap-y-3 min-[430px]:grid-cols-2">
        <DateField id={FROM_DATE_ID} label="Leaving" value={start} min={min} max={max}
          valid={isPlannable} error="Pick a day from today up to a year ahead."
          onPick={(from) => onChange(from, days)} />
        <DateField id="travel-to" label="Back" value={end}
          min={addDays(start || min, (start ? MIN_DAYS : days) - 1)} max={start ? addDays(start, MAX_DAYS - 1) : addDays(max, days - 1)}
          valid={(to) => (start ? to >= addDays(start, MIN_DAYS - 1) && to <= addDays(start, MAX_DAYS - 1) : isPlannable(addDays(to, 1 - days)))}
          error={start ? `Trips can be ${MIN_DAYS} to ${MAX_DAYS} days long.` : "Pick a day up to a year ahead."}
          onPick={pickEnd} />
      </div>
      {start && (
        <button type="button" onClick={() => onChange("", days)} className="mt-2 text-sm font-semibold text-hero-accent underline underline-offset-2">Clear dates</button>
      )}
    </details>
  );
}

/** A date box that keeps what's being typed to itself until it's a date we can plan. */
function DateField({ id, label, value, min, max, valid, error, onPick }: {
  id: string; label: string; value: string; min: string; max: string;
  valid: (iso: string) => boolean; error: string; onPick: (iso: string) => void;
}) {
  const [draft, setDraft] = useState(value);
  const [shown, setShown] = useState(value);
  // Changed from outside (the days stepper, Clear, the other box): show the new date.
  if (value !== shown) {
    setShown(value);
    setDraft(value);
  }
  // While a year is being typed the box holds dates like 0002-12-20: not an error yet.
  const wrong = draft !== "" && !draft.startsWith("0") && !valid(draft);

  return (
    <label className="flex min-w-0 flex-col gap-1.5 text-sm font-semibold text-muted">
      {label}
      <input id={id} type="date" value={draft} min={min} max={max} aria-invalid={wrong}
        onChange={(e) => {
          const next = e.target.value;
          setDraft(next);
          if (next === "" || valid(next)) onPick(next);
        }}
        className="entry w-full min-w-0 px-2.5 py-2.5 text-[0.95rem] text-ink" />
      {wrong && <span role="alert" className="text-xs font-medium text-coral">{error}</span>}
    </label>
  );
}
