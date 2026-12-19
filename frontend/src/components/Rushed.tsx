import type { Mode, Plan, TravelOption } from "@/lib/types";

const BY: Record<Mode, string> = { train: "by train", bus: "by bus", flight: "by flight", cab: "by road" };

/** Why this many days is tight. */
function why(plan: Plan, o: TravelOption) {
  const place = plan.destination.name;
  const each = `It's about ${Math.round(o.hoursOneWay)} hours each way ${BY[o.mode]}`;
  if (o.rushed && o.nights === 0) return `${each}, so you'd sleep on the way there and back, and get one day in ${place}.`;
  if (o.rushed) return `${each}, so you'd arrive late on day 1 and leave the next morning.`;
  if (plan.days === 2 && o.hoursOneWay > 8) return `${each}, for one night in ${place}.`;
  return `${place} is nicer with ${o.easierDays} days or more.`;
}

// A short trip is still planned and priced in full: this only says that it's tight, and offers more days.
export default function Rushed({ plan, option, onDaysChange }: { plan: Plan; option: TravelOption; onDaysChange: (days: number) => void }) {
  const days = option.easierDays;
  if (!days) return null;
  return (
    <section aria-label="A short trip" className="paper slip slip-tucked flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <div className="min-w-0 flex-1 basis-64">
        <h2 className="text-lg">This may be a bit rushed for you</h2>
        <p className="mt-0.5 text-sm text-muted">{why(plan, option)}</p>
      </div>
      <button type="button" onClick={() => onDaysChange(days)} className="rounded-full border border-line px-5 py-2.5 text-sm font-semibold transition hover:bg-field">
        Plan it for {days} days
      </button>
    </section>
  );
}
