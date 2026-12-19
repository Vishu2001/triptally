import { startCity } from "@/lib/booking";
import { inr } from "@/lib/format";
import { childShares, hasChildren, party } from "@/lib/party";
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

  return (
    <section aria-label="Trip summary" data-mode={mode} className="paper trip-ticket relative grid overflow-hidden md:max-lg:grid-cols-[minmax(0,1fr)_280px] xl:grid-cols-[minmax(0,1fr)_280px]">
      <div className="pass">
        <div className="flex items-center justify-between gap-4 bg-brand px-6 py-3 text-white sm:px-7">
          <span className="font-label text-2xl font-semibold tracking-[0.04em] uppercase">{TITLE[mode]}</span>
          {mode !== "cab" && <span className="font-label text-base font-semibold uppercase max-sm:hidden">Return trip</span>}
        </div>

        <TicketView mode={mode}>
          <End label="From" name={flying ? plan.fromCode : mode === "cab" && plan.startTown ? plan.startTown : startCity(plan)} detail={from} big={flying} />
          <End label="To" name={(flying && plan.toCode) || plan.destination.name} detail={to} big={flying && !!plan.toCode} right />
        </TicketView>

        <div className="px-6 py-5 sm:px-7">
          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Info label="Travellers" value={family ? party(plan) : String(plan.people)} />
            <Info label="Duration" value={`${plan.days} days, ${option.nights === 0 ? "no hotel" : `${option.nights} night${option.nights > 1 ? "s" : ""}`}`} />
            <Info label={SEAT[mode]} value={seat} />
            <Info label="Best season" value={plan.destination.bestMonths} />
          </dl>
        </div>
      </div>

      <div className="stub flex flex-col justify-between gap-4 border-t-2 border-dashed border-line p-6 md:max-lg:border-t-0 md:max-lg:border-l-2 xl:border-t-0 xl:border-l-2">
        <div>
          <p className="text-sm text-muted">{family ? "Each adult" : "Your share"}</p>
          <p className={`mt-1 leading-none font-semibold tracking-tight ${option.perPerson >= 100000 ? "text-[2.5rem]" : "text-5xl"} ${mode === "cab" ? "text-[#ffc247]" : ""}`}><RollingPrice amount={option.perPerson} /></p>
          <p className="mt-2 text-sm text-muted">{family ? "door to door" : "per person, door to door"}</p>
          {childShares(plan, option).map((s) => <ChildShare key={s.who} who={`Each ${s.who}, ${s.ages}`} amount={s.amount} />)}
        </div>
        <div>
          <p className="text-sm"><span className="text-muted">Group total</span> <b className="font-semibold">{inr(option.total)}</b></p>
          {mode === "cab"
            ? <p className="mt-1 text-sm text-muted">{option.hoursOneWay} hours each way</p>
            : <div className="barcode mt-3 h-10 w-full opacity-85" aria-hidden />}
        </div>
      </div>
    </section>
  );
}

/** Where it leaves from, where it arrives and what you sit in, read from the bill's own journey line. */
function journey(plan: Plan, option: TravelOption) {
  const line = option.lines.find((l) => /^(Train|Bus|Flight): |^Road trip/.test(l.label));
  const seat = line?.detail.split(" · ")[0] ?? plan.tier;
  const ends = line?.label.match(/^\w+: (.+) → (.+)$/);
  return ends ? { from: ends[1], to: ends[2], seat } : { from: plan.startTown || plan.from === startCity(plan) ? "At your door" : `${plan.from}, at your door`, to: plan.destination.state, seat };
}

function End({ label, name, detail, big, right = false }: { label: string; name: string; detail: string; big: boolean; right?: boolean }) {
  return (
    <div className={right ? "flex min-w-0 max-w-[58%] shrink-0 flex-col items-end text-right" : "min-w-0 flex-1"}>
      <p className="text-sm text-muted">{label}</p>
      <p className={`mt-2 font-label leading-none font-bold uppercase [overflow-wrap:anywhere] ${big ? "text-[clamp(2.25rem,13cqi,3.75rem)]" : "text-[clamp(1.25rem,8.5cqi,2.5rem)]"}`}>{name}</p>
      <p className="mt-1.5 max-w-[24ch] text-sm text-muted">{detail}</p>
    </div>
  );
}

function ChildShare({ who, amount }: { who: string; amount: number }) {
  return (
    <p className="mt-2 flex items-baseline justify-between gap-3 border-t border-dashed border-line pt-2">
      <span className="text-sm text-muted">{who}</span>
      <b className="text-lg font-semibold whitespace-nowrap tabular-nums">{inr(amount)}</b>
    </p>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="font-semibold">{value}</dd>
    </div>
  );
}
