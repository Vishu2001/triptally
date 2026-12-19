import { daysNeeded } from "@/lib/modes";
import { hasChildren } from "@/lib/party";
import { PLACES } from "@/lib/places";
import type { Plan, PlanEdits } from "@/lib/types";
import DateBanner from "./DateBanner";
import BookTrip from "./BookTrip";
import CostBreakdown from "./CostBreakdown";
import Itinerary from "./Itinerary";
import OneStop from "./OneStop";
import PriceChanges from "./PriceChanges";
import Rushed from "./Rushed";
import ProTip from "./ProTip";
import ShareButton from "./ShareButton";
import TripTicket from "./TripTicket";
import WhatToEat from "./WhatToEat";
import WithChildren from "./WithChildren";

// One plan: its ticket, the days, what to eat, what it costs, then booking and sharing. The way of travelling is picked
// in the form, which shows the price of each.
export default function PlanResult({ plan, edits, selectedDay, onSelectDay, onEditsChange, onOneStopChange, onDaysChange }: {
  plan: Plan;
  edits: PlanEdits;
  selectedDay: number | null;
  onSelectDay: (day: number) => void;
  onEditsChange: (edits: PlanEdits) => void;
  onOneStopChange: (oneStop: boolean) => void;
  onDaysChange: (days: number) => void;
}) {
  const option = plan.options.find((o) => o.mode === plan.selected && o.available);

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
          <Rushed plan={plan} option={option} onDaysChange={onDaysChange} />
          <PriceChanges changes={option.priceChanges} />
          {option.oneStop && <OneStop offer={option.oneStop} who={hasChildren(plan) ? "per adult" : "each"} onChoose={onOneStopChange} />}
          {plan.tip && (
            <p className="paper slip slip-tucked"><b className="font-semibold">Room for one more?</b> {plan.tip}</p>
          )}
        </div>
      )}

      <DateBanner start={plan.startDate ?? ""} days={plan.days} />
      {/* Advice for this place, next to the trip it's about. */}
      {PLACES[plan.destination.key] && <ProTip place={plan.destination.name} tips={PLACES[plan.destination.key].tips} />}

      {option && (
        <>
          <Itinerary destination={plan.destination} who={hasChildren(plan) ? "per adult" : "per person"} days={option.itinerary} ideas={plan.destination.morePlaces}
            edits={edits} selectedDay={selectedDay} onSelectDay={onSelectDay} onChange={onEditsChange} />
          <WhatToEat destination={plan.destination} />
          <CostBreakdown plan={plan} option={option} />
          {hasChildren(plan) && <WithChildren option={option} />}
          {/* Once the plan is settled: book it, then tell the group. Each gets a full-width row. */}
          <BookTrip plan={plan} option={option} />
          <ShareButton plan={plan} option={option} />
        </>
      )}
    </>
  );
}
