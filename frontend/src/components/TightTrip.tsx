import type { Mode, Plan, TravelOption } from "@/lib/types";
import Icon, { type IconName } from "./Icon";

const ON: Record<Mode, [string, string]> = { train: ["on the ", "train"], bus: ["on the ", "bus"], flight: ["", "travelling"], cab: ["on the ", "road"] };
const some = (n: number, what: string) => `${n} ${what}${n === 1 ? "" : "s"}`;

/**
 * Whether more of the trip goes on the way than at the place. With no hotel night there's one day there, between
 * nights of 10 hours or more each way. On two days it's the 41 hours from 6 am to 11 pm the next day, less the travelling.
 */
function mostlyTravelling(days: number, o: TravelOption) {
  return !!o.rushed && (o.nights === 0 || 4 * o.hoursOneWay > 24 * (days - 1) + 17);
}

/** One length of this trip: the time there, the way there, the hotel. */
function facts(option: TravelOption, days: number, nights: number, place: string): [IconName, string][] {
  // Every night that isn't at the hotel is on the way.
  const moving = days - 1 - nights;
  const full = days - 2;
  return [
    ["sun", moving ? `${some(days - moving, "day")} in ${place}` : full > 0 ? `${some(full, "full day")} in ${place}` : `No full day in ${place}`],
    moving ? ["moon", `${some(moving, "night")} ${option.mode === "flight" ? "on the way" : ON[option.mode].join("")}`] : ["clock", `${some(option.hoursOneWay, "hour")} each way`],
    ["bed", nights ? some(nights, "hotel night") : "No hotel"],
  ];
}

// A short trip is still planned and priced in full: this shows what it leaves time for, beside a longer one.
export default function TightTrip({ plan, option, onDaysChange }: { plan: Plan; option: TravelOption; onDaysChange: (days: number) => void }) {
  const { easierDays, easierNights, nights, mode } = option;
  if (!easierDays) return null;
  const place = plan.destination.name;
  const moving = plan.days - 1 - nights;
  const hours = some(option.hoursOneWay, "hour");
  const [on, word] = ON[mode];
  const there = <span className="text-hero-accent">{place}</span>;

  return (
    <section aria-labelledby="tight-trip" className="tight-trip">
      <div className="tight-trip-layout">
        <div className="flex flex-col items-start">
          <p className="flex items-center gap-1.5 rounded-full bg-amber/15 px-2.5 py-1 font-label text-sm leading-none font-semibold tracking-[0.06em] text-amber uppercase">
            <Icon name="clock" className="size-4" /> Tight trip
          </p>
          <h2 id="tight-trip" className="mt-3 text-2xl leading-tight">
            {mostlyTravelling(plan.days, option)
              ? <>More time {on}<span className="text-amber">{word}</span> <span className="block">than in {there}</span></>
              : <>{there} is <span className="text-amber">tight</span> in {plan.days} days</>}
          </h2>
          <p className="mt-2 text-sm text-muted">
            {option.rushed && nights === 0 ? `It's ${hours} each way, and you'd sleep on the way ${moving === 2 ? "both nights" : `all ${moving} nights`}.`
              : option.rushed ? `It's ${hours} each way, so you'd arrive late on day 1 and leave the next morning.`
              : plan.days === 2 && option.hoursOneWay >= 5 ? `It's ${hours} each way, so there's no full day in ${place}.`
              : `You can do it, but ${place} is nicer with ${easierDays} days or more.`}
          </p>
        </div>
        <div className={`grid gap-3 ${easierNights ? "grid-cols-2" : ""} @2xl:row-span-2 @2xl:self-start`}>
          <Pace label="Your plan" days={plan.days} facts={facts(option, plan.days, nights, place)} />
          {easierNights ? <Pace label="Easier pace" days={easierDays} facts={facts(option, easierDays, easierNights, place)} easier /> : null}
        </div>
        <div className="flex flex-col items-center gap-2 @2xl:items-start">
          <button type="button" onClick={() => onDaysChange(easierDays)}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-brand px-8 font-semibold text-white transition hover:bg-brand-dark active:translate-y-px @2xl:w-auto">
            Switch to {easierDays} days <span aria-hidden="true">→</span>
          </button>
          <p className="text-xs text-muted">Prices update as soon as you switch</p>
        </div>
      </div>
    </section>
  );
}

function Pace({ label, days, facts, easier = false }: { label: string; days: number; facts: [IconName, string][]; easier?: boolean }) {
  return (
    <div className={`min-w-0 rounded-2xl border-[1.5px] p-3 sm:p-4 ${easier ? "border-hero-accent bg-brand/35" : "border-transparent bg-field"}`}>
      <p className={`text-sm ${easier ? "text-hero-accent" : "text-muted"}`}>{label}</p>
      <p className={`mt-1 font-label text-[2rem] leading-none font-bold uppercase ${easier ? "text-hero-accent" : ""}`}>{days} days</p>
      <ul className="mt-3 grid gap-2 text-sm leading-snug">
        {facts.map(([icon, text]) => (
          <li key={icon} className="flex items-start gap-1.5">
            <Icon name={icon} className={`mt-0.5 size-4 ${icon === "sun" ? "text-amber" : easier ? "text-hero-accent" : "text-muted"}`} />
            <span className="min-w-0">{text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
