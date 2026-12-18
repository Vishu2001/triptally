"use client";

import { tripRange } from "@/lib/dates";
import { FROM_DATE_ID } from "./TravelDates";

/** Asks the planner to unfold, on a phone, so the date fields can be seen. */
export const OPEN_DATES = "triptally:open-dates";

/** Takes the traveller to the date fields in the planner and opens the calendar. */
function goToDates() {
  window.dispatchEvent(new Event(OPEN_DATES));
  // The planner unfolds on the next render: wait for it before looking for the field.
  requestAnimationFrame(() => requestAnimationFrame(focusDates));
}

function focusDates() {
  const field = document.getElementById(FROM_DATE_ID) as HTMLInputElement | null;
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

export default function DateBanner({ start, days }: { start: string; days: number }) {
  return (
    <section aria-label="Travel dates" className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-white/15 pb-4 text-sm">
      <p className="min-w-0 text-stone-200">
        {start ? tripRange(start, days) : "Dates affect fares and hotel rates."}
      </p>
      <button type="button" onClick={goToDates} className="flex min-h-11 items-center gap-2 font-semibold text-hero-accent underline underline-offset-4">
        {start ? "Change dates" : "Add travel dates"}
      </button>
    </section>
  );
}
