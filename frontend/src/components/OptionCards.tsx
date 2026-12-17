import { inr, travelTime } from "@/lib/format";
import { daysNeeded } from "@/lib/modes";
import { hasChildren } from "@/lib/party";
import type { Mode, Plan, TravelOption } from "@/lib/types";
import Icon from "./Icon";

const MODE_ORDER: Mode[] = ["train", "bus", "flight", "cab"];
const NAME: Record<Mode, string> = { train: "Train", bus: "Bus", flight: "Flight", cab: "Road trip" };

// Each way to travel that works is a ticket: how, how long, and what each person pays for the whole
// trip. The one you're on is the paper one. The order is fixed, so a ticket never moves when tapped.
// Ways that can't work are one quiet line; if you asked for one, the note above the pass says so.
export default function OptionCards({ plan, selected, onSelect }: { plan: Plan; selected: Mode | null; onSelect: (m: Mode) => void }) {
  const ordered = [...plan.options].sort((a, b) => MODE_ORDER.indexOf(a.mode) - MODE_ORDER.indexOf(b.mode));
  const impossible = ordered.filter((o) => !o.available);
  const why = (o: TravelOption) => {
    const days = daysNeeded(o);
    return days ? `${NAME[o.mode]}: needs ${days} days or more.` : `${o.reason}.`;
  };

  return (
    <section aria-labelledby="ways">
      <h2 id="ways" className="on-veil text-2xl">Ways to get there</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {ordered.filter((o) => o.available).map((o) => {
          const on = o.mode === selected;
          const notes = [
            o.mode === plan.cheapest && "Best value",
            o.mode === plan.fastest && "Fastest",
            o.mode === plan.requestedMode && "Your choice",
          ].filter(Boolean);
          return (
            <button key={o.mode} type="button" data-option-mode={o.mode} onClick={() => onSelect(o.mode)} aria-pressed={on} title={travelTime(o)}
              className={`mode-ticket ${on ? "paper" : ""}`}>
              <span className="min-w-0 p-5">
                <span className="flex items-center gap-3 text-xl font-semibold tracking-tight"><Icon name={o.mode} className="size-6 text-hero-accent" />{NAME[o.mode]}</span>
                <span className="mt-2 block text-muted">{o.hoursOneWay} hours one way</span>
                <span className="mt-0.5 block min-h-6 font-semibold text-leaf">{notes.join(" · ")}</span>
              </span>
              <span className="mode-ticket-price">
                <span className="text-[1.75rem] leading-none font-semibold tracking-tight">{inr(o.perPerson)}</span>
                <span className="mt-1.5 text-sm text-muted">{hasChildren(plan) ? "per adult" : "per person"}</span>
                <span className={`mt-3 text-sm font-semibold ${on ? "" : "text-hero-accent"}`}>{on ? "✓ Selected" : "Choose"}</span>
              </span>
            </button>
          );
        })}
      </div>
      {impossible.length > 0 && (
        <p className="on-veil mt-3 text-sm">{[...new Set(impossible.map(why))].join(" ")}</p>
      )}
    </section>
  );
}
