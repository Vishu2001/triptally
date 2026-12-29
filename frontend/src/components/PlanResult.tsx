import { daysNeeded, whyNot } from "@/lib/modes";
import { hasChildren } from "@/lib/party";
import type { Mode, ModeChoice, Plan, PlanEdits } from "@/lib/types";
import { useAbout } from "@/lib/useAbout";
import DateBanner from "./DateBanner";
import BookTrip from "./BookTrip";
import CostBreakdown from "./CostBreakdown";
import Itinerary from "./Itinerary";
import NewTrip from "./NewTrip";
import OneStop from "./OneStop";
import TightTrip from "./TightTrip";
import ShareButton from "./ShareButton";
import TripTicket from "./TripTicket";
import Ways from "./Ways";
import WhatToEat from "./WhatToEat";
import WithChildren from "./WithChildren";

// One plan: its ticket with the slips that hang from it, the days, what to eat, what it costs, then booking and sharing.
export default function PlanResult({ plan, mode, notice, edits, selectedDay, onSelectDay, onEditsChange, onModeChange, onOneStopChange, onDaysChange }: {
  plan: Plan;
  /** The way of travelling picked in the form. */
  mode: ModeChoice;
  /** A way of travelling that can't be used was tapped: which, and why. */
  notice: { mode: Mode; text: string } | null;
  edits: PlanEdits;
  selectedDay: number | null;
  onSelectDay: (day: number) => void;
  onEditsChange: (edits: PlanEdits) => void;
  onModeChange: (mode: Mode) => void;
  onOneStopChange: (oneStop: boolean) => void;
  onDaysChange: (days: number) => void;
}) {
  const option = plan.options.find((o) => o.mode === plan.selected && o.available);
  const refused = option && plan.options.find((o) => o.mode === plan.requestedMode && !o.available);
  const { photos, dishes } = useAbout(plan.destination.key);

  // Nothing fits the days picked: the fewest days that would, one tap away.
  const enough = plan.selected ? [] : plan.options.map(daysNeeded).filter((d) => d !== null);
  const days = enough.length > 0 ? Math.min(...enough) : null;

  return (
    <>
      {plan.note && (
        <div className="paper slip">
          <p>{refused ? `${whyNot(plan.destination.name, refused)} This is the cheapest way instead.` : plan.note}</p>
          {days && <button type="button" onClick={() => onDaysChange(days)} className="btn mt-3 max-sm:w-full">Plan it for {days} days</button>}
        </div>
      )}

      {option && (
        <div>
          <TripTicket plan={plan} option={option} />
          <div className="slips">
            <Ways plan={plan} mode={mode} notice={notice} onPick={onModeChange} />
            <DateBanner destination={plan.destination} start={plan.startDate} days={plan.days} changes={option.priceChanges} />
            {option.oneStop && <OneStop offer={option.oneStop} who={hasChildren(plan) ? "per adult" : "each"} onChoose={onOneStopChange} />}
            {plan.tip && (
              <section aria-labelledby="one-more" className="paper slip slip-saving">
                <h2 id="one-more" className="slip-title">Room for one more?</h2>
                <p className="mt-1 max-w-[70ch] text-sm text-muted">{plan.tip}</p>
              </section>
            )}
          </div>
        </div>
      )}

      {option && <TightTrip plan={plan} option={option} onDaysChange={onDaysChange} />}

      {option && (
        <>
          <Itinerary destination={plan.destination} photos={photos} who={hasChildren(plan) ? "per adult" : "per person"} start={plan.startDate} days={option.itinerary} ideas={plan.destination.morePlaces}
            edits={edits} selectedDay={selectedDay} onSelectDay={onSelectDay} onChange={onEditsChange} />
          {dishes.length > 0 && <WhatToEat destination={plan.destination} dishes={dishes} />}
          <CostBreakdown plan={plan} option={option} />
          {hasChildren(plan) && <WithChildren option={option} />}
          {/* Once the plan is settled: book it, then tell the group. Each gets a full-width row. */}
          <BookTrip plan={plan} option={option} />
          <ShareButton plan={plan} option={option} />
          {/* On a phone, tabbing here scrolls it clear of the price bar. */}
          <NewTrip className="btn btn-quiet justify-self-center max-lg:scroll-mb-28 [&>svg]:-ml-0.75" />
        </>
      )}
    </>
  );
}
