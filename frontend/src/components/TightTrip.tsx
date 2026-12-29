import type { Mode, Plan, TravelOption } from "@/lib/types";
import Icon, { type IconName } from "./Icon";

const ON: Record<Mode, string> = { train: "on the train", bus: "on the bus", flight: "on the way", cab: "on the road" };
const some = (n: number, what: string) => `${n} ${what}${n === 1 ? "" : "s"}`;

/** The hours left at the place, from 6 am on the first day to 11 pm on the last. */
const hoursThere = (days: number, o: TravelOption) => 24 * (days - 1) + 17 - 2 * o.hoursOneWay;

const stay = (hours: number) => (hours < 48 ? some(Math.round(hours), "hour") : some(Math.round(hours / 24), "day"));

/** Whether the way there and back takes longer than the stay. */
const longerOnTheWay = (days: number, o: TravelOption) => 2 * o.hoursOneWay > hoursThere(days, o);

/** The same for this plan, or it has no hotel night: then it's one day there, between two nights of travel. */
const mostlyTravelling = (days: number, o: TravelOption) => (!!o.rushed && o.nights === 0) || longerOnTheWay(days, o);

/** One length of this trip: how many of its days are spent there, then the way there and the hotel. */
function pace(option: TravelOption, days: number, nights: number, place: string) {
  // Every night that isn't at the hotel is on the way.
  const moving = days - 1 - nights;
  const there = moving ? days - moving : Math.max(0, days - 2);
  const facts: [IconName, string][] = [
    ["sun", moving && nights && longerOnTheWay(days, option) ? `About ${stay(hoursThere(days, option))} in ${place}`
      : moving ? `${some(there, "day")} in ${place}` : there > 0 ? `${some(there, "full day")} in ${place}` : `No full day in ${place}`],
    moving ? ["moon", `${some(moving, "night")} ${ON[option.mode]}`] : ["clock", `${some(option.hoursOneWay, "hour")} each way`],
    ["bed", nights ? some(nights, "hotel night") : "No hotel"],
  ];
  return { days, there, facts };
}

// A short trip is still planned and priced in full: this shows what it leaves time for, beside a longer one.
export default function TightTrip({ plan, option, onDaysChange }: { plan: Plan; option: TravelOption; onDaysChange: (days: number) => void }) {
  const { easierDays, easierNights, nights, mode } = option;
  if (!easierDays) return null;
  const place = plan.destination.name;
  const moving = plan.days - 1 - nights;
  const hours = some(option.hoursOneWay, "hour");

  return (
    <section aria-labelledby="tight-trip" className="panel tight-trip">
      <div className="tight-trip-layout">
        <div>
          <h2 id="tight-trip" className="section-title">
            {mostlyTravelling(plan.days, option) ? `More time ${mode === "flight" ? "travelling" : ON[mode]} than in ${place}` : `${place} is tight in ${plan.days} days`}
          </h2>
          <p className="mt-2 text-muted">
            {option.rushed && nights === 0 ? `It's ${hours} each way, and you'd sleep on the way ${moving === 2 ? "both nights" : `all ${moving} nights`}.`
              : option.rushed && plan.days === 2 ? `It's ${hours} each way, so you'd arrive late on day 1 and leave the next morning.`
              : plan.days === 2 && option.hoursOneWay >= 5 ? `It's ${hours} each way, so there's no full day in ${place}.`
              : mostlyTravelling(plan.days, option) ? `It's ${hours} each way, which leaves about ${stay(hoursThere(plan.days, option))} in ${place}.`
              : option.rushed ? `It's ${hours} each way, so only ${plan.days - moving} of your ${plan.days} days are in ${place}.`
              : `You can do it, but ${place} is nicer with ${easierDays} days or more.`}
          </p>
        </div>
        <div className={`grid content-start gap-3 ${easierNights ? "grid-cols-2" : ""} @2xl:row-span-2`}>
          <Pace label="Your plan" {...pace(option, plan.days, nights, place)} />
          {easierNights ? <Pace label="Easier pace" {...pace(option, easierDays, easierNights, place)} easier /> : null}
        </div>
        <button type="button" onClick={() => onDaysChange(easierDays)} className="btn w-full self-end @2xl:w-fit">
          Switch to {easierDays} days
        </button>
      </div>
    </section>
  );
}

/** The days as stops along a road: the filled ones are spent there, the first and last on the way. */
function Pace({ label, days, there, facts, easier = false }: { label: string; days: number; there: number; facts: [IconName, string][]; easier?: boolean }) {
  const first = Math.ceil((days - there) / 2);
  return (
    <div className="pace" data-easier={easier || undefined}>
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-0.5 text-[1.75rem] leading-none font-semibold">{days} days</p>
      <ol aria-hidden="true" className="pace-days">
        {Array.from({ length: days }, (_, i) => <li key={i} data-there={i >= first && i < first + there} />)}
      </ol>
      <ul className="grid gap-2 text-sm leading-snug">
        {facts.map(([icon, text]) => (
          <li key={icon} className="flex items-start gap-1.5">
            <Icon name={icon} className="mt-px size-4.5 text-muted" />
            <span className="min-w-0">{text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
