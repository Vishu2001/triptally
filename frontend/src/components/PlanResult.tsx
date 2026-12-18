"use client";

import { useState } from "react";

import { holdInPlace } from "@/lib/holdInPlace";
import { daysNeeded } from "@/lib/modes";
import { hasChildren } from "@/lib/party";
import { PLACES } from "@/lib/places";
import type { Mode, Plan, PlanEdits } from "@/lib/types";
import DateBanner from "./DateBanner";
import BookTrip from "./BookTrip";
import Card from "./Card";
import CostBreakdown from "./CostBreakdown";
import Itinerary from "./Itinerary";
import OneStop from "./OneStop";
import OptionCards from "./OptionCards";
import PriceChanges from "./PriceChanges";
import ProTip from "./ProTip";
import ShareButton from "./ShareButton";
import TripTicket from "./TripTicket";
import WithChildren from "./WithChildren";

// One plan: its ticket, a ticket per way to travel, the bill, and the road through the days.
// Switching modes is instant: the API already returned every option.
// Picking a card also updates the form's "How would you like to travel?", so both always agree.
export default function PlanResult({ plan, edits, openDays, onToggleDay, onEditsChange, onOneStopChange, onModeChange, onDaysChange }: {
  plan: Plan;
  edits: PlanEdits;
  openDays: number[];
  onToggleDay: (day: number) => void;
  onEditsChange: (edits: PlanEdits) => void;
  onOneStopChange: (oneStop: boolean) => void;
  onModeChange: (mode: Mode) => void;
  onDaysChange: (days: number) => void;
}) {
  const [mode, setMode] = useState<Mode | null>(plan.selected);
  const pick = (m: Mode) => {
    holdInPlace(`[data-option-mode="${m}"]`);
    setMode(m);
    onModeChange(m);
  };
  const option = plan.options.find((o) => o.mode === mode && o.available);

  // Nothing fits the days picked: the fewest days that would, one tap away.
  const enough = plan.selected ? [] : plan.options.map(daysNeeded).filter((d) => d !== null);
  const days = enough.length > 0 ? Math.min(...enough) : null;

  return (
    <>
      {plan.note && (
        <div className="paper slip">
          <p>{plan.note}</p>
          {days && (
            <button type="button" onClick={() => onDaysChange(days)}
              className="mt-3 mb-1 ticket-button w-full bg-brand px-8 py-2.5 text-lg font-semibold text-white transition hover:bg-brand-dark active:translate-y-px sm:w-auto">
              Plan it for {days} days
            </button>
          )}
        </div>
      )}

      {option && (
        <div>
          <TripTicket plan={plan} option={option} />
          {/* Slips tucked under the ticket. */}
          <PriceChanges changes={option.priceChanges} />
          {option.oneStop && <OneStop offer={option.oneStop} who={hasChildren(plan) ? "per adult" : "each"} onChoose={onOneStopChange} />}
          {plan.tip && mode === plan.selected && (
            <p className="paper slip slip-tucked"><b className="font-semibold">Room for one more?</b> {plan.tip}</p>
          )}
        </div>
      )}

      <DateBanner start={plan.startDate ?? ""} days={plan.days} />
      <OptionCards plan={plan} selected={mode} onSelect={pick} />
      {/* Advice for this place, next to the trip it's about. */}
      {PLACES[plan.destination.key] && <ProTip place={plan.destination.name} tips={PLACES[plan.destination.key].tips} />}

      {option && (
        <>
          <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-2">
            {/* The bill stays in view beside a long day plan, so dropping a place shows what it saves. */}
            <div className="xl:sticky xl:top-5"><CostBreakdown plan={plan} option={option} /></div>
            <Card id="itinerary" title="Your trip, day by day" subtitle="Tap a day to see or change what&rsquo;s planned.">
              <Itinerary destination={plan.destination.key} days={option.itinerary} ideas={plan.destination.morePlaces} edits={edits} openDays={openDays} onToggleDay={onToggleDay} onChange={onEditsChange} />
            </Card>
          </div>
          {hasChildren(plan) && <WithChildren option={option} />}
          {/* Once the plan is settled: book it, then tell the group. Each gets a full-width row. */}
          <BookTrip plan={plan} option={option} />
          <ShareButton plan={plan} option={option} />
        </>
      )}
    </>
  );
}
