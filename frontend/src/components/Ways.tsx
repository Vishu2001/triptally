import { inr } from "@/lib/format";
import { holdInPlace } from "@/lib/holdInPlace";
import { compareLine, MODES } from "@/lib/modes";
import { hasChildren } from "@/lib/party";
import type { Mode, ModeChoice, Plan } from "@/lib/types";
import Choice, { ChoiceNote } from "./Choice";

// Phones: with a plan on screen the form is folded away, so this slip under the ticket says what the same trip costs by
// each way of travelling. A tap switches to it. On a laptop the form is beside the ticket, and says the same.
export default function Ways({ plan, mode, notice, onPick }: {
  plan: Plan;
  /** Picked in the form. Its price follows a moment later. */
  mode: ModeChoice;
  notice: { mode: Mode; text: string } | null;
  onPick: (mode: Mode) => void;
}) {
  const picked = mode === "any" ? plan.selected : mode;
  return (
    <section id="compare" aria-labelledby="compare-title" className="paper slip lg:hidden">
      <h2 id="compare-title" className="slip-title">Ways to get there</h2>
      <p className="mt-1 text-sm text-muted">{compareLine(plan)}{hasChildren(plan) && " Prices are per adult."}</p>
      <div role="radiogroup" aria-labelledby="compare-title" className="modes mt-2.5 grid grid-cols-4">
        {MODES.map((m) => {
          const way = plan.options.find((o) => o.mode === m.value && o.available);
          return (
            <Choice key={m.value} name="compare" value={m.value} icon={m.icon} label={m.label} checked={picked === m.value} off={!way}
              price={way ? inr(way.perPerson) : undefined} time={way ? `${way.hoursOneWay} h` : undefined}
              onPick={() => { holdInPlace("#compare"); onPick(m.value); }} />
          );
        })}
      </div>
      <ChoiceNote text={notice?.text} at={MODES.findIndex((m) => m.value === notice?.mode)} of={MODES.length} />
    </section>
  );
}
