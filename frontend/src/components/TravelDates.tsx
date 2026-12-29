"use client";

import { useState } from "react";

import { addDays, daysBetween, isPlannable, plannableDays } from "@/lib/dates";
import { useHydrated } from "@/lib/useHydrated";
import Icon from "./Icon";

const FROM_ID = "travel-from";
/** Asks the planner to unfold, on a phone, so the date fields can be seen. */
export const OPEN_DATES = "triptally:open-dates";

const MIN_DAYS = 2;
const MAX_DAYS = 15;

// Optional travel dates, folded into one line until wanted: from when to when. The trip's length lives in one place (days), so the
// "to" date is worked out from it, and picking another "to" date changes the number of days.
export default function TravelDates({ start, days, onChange }: {
  start: string; days: number; onChange: (start: string, days: number) => void;
}) {
  const hydrated = useHydrated();
  const { min, max } = plannableDays();
  const end = start && addDays(start, days - 1);

  function pickEnd(to: string) {
    if (!to) return onChange("", days);
    // Only "to" filled in: count back from it.
    if (!start) return onChange(addDays(to, 1 - days), days);
    onChange(start, daysBetween(start, to) + 1);
  }

  return (
    <details className="group mt-2.5" open={start !== "" || undefined}>
      {/* A box like Days and Travellers above it, so it reads as part of the form and not as small print. */}
      <summary className="entry flex min-h-11 cursor-pointer list-none items-center gap-2.5 px-3 py-1.5 group-open:hidden [&::-webkit-details-marker]:hidden">
        <Icon name="calendarPlus" className="-ml-0.5 size-5 text-hero-accent" />
        <span className="flex min-w-0 flex-1 items-baseline gap-2.5"><span className="font-semibold">Add travel dates</span><span className="text-sm text-muted">Optional</span></span>
        <Icon name="next" className="-mr-1.25 size-4 text-hero-accent" />
      </summary>
      {hydrated && <div className="relative grid gap-x-2.5 gap-y-3 min-[430px]:grid-cols-2">
        <DateField id={FROM_ID} label="Leaving" value={start} min={min} max={max}
          valid={isPlannable} error="Pick a day from today up to a year ahead."
          onPick={(from) => onChange(from, days)} />
        <DateField id="travel-to" label="Back" value={end}
          min={addDays(start || min, (start ? MIN_DAYS : days) - 1)} max={start ? addDays(start, MAX_DAYS - 1) : addDays(max, days - 1)}
          valid={(to) => (start ? to >= addDays(start, MIN_DAYS - 1) && to <= addDays(start, MAX_DAYS - 1) : isPlannable(addDays(to, 1 - days)))}
          error={start ? `Trips can be ${MIN_DAYS} to ${MAX_DAYS} days long.` : "Pick a day up to a year ahead."}
          onPick={pickEnd} />
        {start && (
          <button type="button" onClick={() => onChange("", days)} className="absolute -top-2 -right-2 p-2 text-sm font-medium text-hero-accent underline underline-offset-2">Clear dates</button>
        )}
      </div>}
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
    <label className="flex min-w-0 flex-col gap-1.5 text-sm font-medium text-muted">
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

/** From anywhere on the page: takes the traveller to the date fields in the planner and opens the calendar. */
export function DatesButton({ picked, className = "" }: { picked: boolean; className?: string }) {
  function goToDates() {
    window.dispatchEvent(new Event(OPEN_DATES));
    // The planner unfolds on the next render: wait for it before looking for the field.
    requestAnimationFrame(() => requestAnimationFrame(focusDates));
  }
  return (
    <button type="button" onClick={goToDates} className={`btn btn-quiet ${className}`}>
      <Icon name="calendar" className="-ml-0.5 size-5" /> {picked ? "Change dates" : "Add travel dates"}
    </button>
  );
}

function focusDates() {
  const field = document.getElementById(FROM_ID) as HTMLInputElement | null;
  if (!field) return;
  field.closest("details")?.setAttribute("open", "");
  field.scrollIntoView({ block: "center" });
  field.focus({ preventScroll: true });
  try {
    field.showPicker();
  } catch {
    // Not every browser lets a page open the calendar. The field is focused either way.
  }
}
