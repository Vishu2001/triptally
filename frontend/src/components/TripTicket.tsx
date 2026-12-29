import { startCity } from "@/lib/booking";
import { tripSpan } from "@/lib/dates";
import { inr } from "@/lib/format";
import { endOf, lengthOf, startOf } from "@/lib/lettering";
import { childShares, hasChildren, party, shareLabel } from "@/lib/party";
import type { Mode, Plan, TravelOption } from "@/lib/types";
import RollingPrice from "./RollingPrice";
import TicketView from "./TicketView";

const TITLE: Record<Mode, string> = { flight: "Boarding pass", train: "Train ticket", bus: "Bus ticket", cab: "Road trip" };
const SEAT: Record<Mode, string> = { flight: "Seat", train: "Seat", bus: "Seat", cab: "Cab" };

// The headline result, as the ticket you'd really hold for this way of travelling: a boarding pass
// with airport codes, a punched train ticket, a bus ticket torn off a roll, or for a road trip no
// ticket at all but the cab's meter.
export default function TripTicket({ plan, option }: { plan: Plan; option: TravelOption }) {
  const { mode } = option;
  const { from, to, seat } = journey(plan, option);
  const family = hasChildren(plan);
  const flying = mode === "flight";
  const start = flying ? plan.fromCode : mode === "cab" && plan.startTown ? plan.startTown : startCity(plan);
  const end = (flying && plan.toCode) || plan.destination.name;

  return (
    <section aria-label="Your ticket" data-mode={mode} className="paper trip-ticket">
      <div className="pass">
        <PassHead title={TITLE[mode]}>{plan.startDate ? tripSpan(plan.startDate, plan.days) : mode === "cab" ? "Door to door" : "Return trip"}</PassHead>

        <TicketView mode={mode} fit={lengthOf(start) + lengthOf(end)}>
          <End label="From" name={start} detail={from} />
          <End label="To" name={end} detail={to} right />
        </TicketView>
      </div>

      <div className="stub">
        <div>
          <p className="text-sm font-medium text-muted">{shareLabel(plan)}</p>
          <p id="price" className={`ticket-price ${mode === "cab" ? "text-[#ffc247]" : ""}`}><RollingPrice amount={option.perPerson} /></p>
          {plan.people > 1 && <p className="mt-1.5 text-sm text-muted">Group total <b className="font-medium whitespace-nowrap text-ink">{inr(option.total)}</b></p>}
        </div>
        {family && (
          <div className="stub-shares">
            {childShares(plan, option).map((s) => <ChildShare key={s.who} who={`Each ${s.who}, ${s.ages}`} amount={s.amount} />)}
          </div>
        )}
        {mode !== "cab" && <div className="barcode" aria-hidden />}
      </div>

      <dl className="facts">
        <Info label="One way" value={`${option.hoursOneWay} hours`} />
        <Info label="Trip" value={`${plan.days}\u00a0days, ${option.nights === 0 ? "no" : option.nights}\u00a0${option.nights === 0 ? "hotel" : option.nights > 1 ? "nights" : "night"}`} />
        <Info label={SEAT[mode]} value={seat} />
        <Info label="Travellers" value={family ? party(plan) : String(plan.people)} />
      </dl>
    </section>
  );
}

/** The strip along the top. */
export function PassHead({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 bg-brand px-5 py-2.5 text-white sm:px-7">
      <h2 className="text-lg">{title}</h2>
      <span className="text-sm font-medium whitespace-nowrap">{children}</span>
    </div>
  );
}

/** Where it leaves from, where it arrives and what you sit in, read from the bill's own journey line. */
function journey(plan: Plan, option: TravelOption) {
  const line = option.lines.find((l) => /^(Train|Bus|Flight): |^Road trip/.test(l.label));
  const seat = line?.detail.split(" · ")[0] ?? plan.tier;
  const ends = line?.label.match(/^\w+: (.+) → (.+)$/);
  return ends ? { from: ends[1], to: ends[2], seat } : { from: plan.startTown || plan.from === startCity(plan) ? "At your door" : `${plan.from}, at your door`, to: plan.destination.state, seat };
}

function End({ label, name, detail, right = false }: { label: string; name: string; detail: string; right?: boolean }) {
  return (
    <div className={right ? "flex flex-col items-end text-right" : ""}>
      <p className="text-sm text-muted">{label}</p>
      <p className="fitted ticket-end mt-2" style={right ? { marginRight: endOf(name) } : { marginLeft: startOf(name) }}>{name}</p>
      <p className="mt-1.5 max-w-[24ch] text-sm text-muted">{detail}</p>
    </div>
  );
}

function ChildShare({ who, amount }: { who: string; amount: number }) {
  return (
    <p className="mt-2 flex items-baseline justify-between gap-3 border-t border-dashed border-line pt-2">
      <span className="text-sm text-muted">{who}</span>
      <b className="text-lg font-medium whitespace-nowrap">{inr(amount)}</b>
    </p>
  );
}

export function Info({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="leading-snug font-medium">{value}</dd>
    </div>
  );
}
