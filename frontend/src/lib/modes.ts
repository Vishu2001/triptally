import type { IconName } from "@/components/Icon";
import { either } from "./format";
import { CITY_PREFIX, HERE, TOWN, type Catalog, type Mode, type Plan, type TravelOption, type TripForm } from "./types";

/** The ways of travelling, in the order they're offered. */
export const MODES: { value: Mode; icon: IconName; label: string }[] = [
  { value: "train", icon: "train", label: "Train" },
  { value: "bus", icon: "bus", label: "Bus" },
  { value: "flight", icon: "flight", label: "Flight" },
  { value: "cab", icon: "cab", label: "Road trip" },
];

const NAME: Record<Mode, string> = { train: "train", bus: "bus", flight: "flight", cab: "road trip" };
const NONE: Record<Mode, string> = { train: "There's no train to", bus: "There's no bus to", flight: "There are no flights to", cab: "There's no road trip to" };
const ALL = Object.keys(NAME) as Mode[];
/** From a city to the destination at this place in the catalog's list: see Catalog. */
const waysOf = (city: Catalog["cities"][number], at: number) => ALL.filter((_, i) => (parseInt(city.ways?.[at] ?? "f", 16) >> i) & 1);

/** How many days this way of travelling needs, when the trip is too short for it. */
export const daysNeeded = (o: TravelOption) => Number(o.reason?.match(/needs at least (\d+) days/)?.[1]) || null;

/** Why a plan couldn't use this way of travelling. */
export function whyNot(place: string, o: TravelOption) {
  const days = daysNeeded(o);
  return days ? `${place} by ${NAME[o.mode]} takes about ${Math.round(o.hoursOneWay)} hours each way. Pick ${days} days or more.` : `${o.reason}.`;
}

export const BY: Record<Mode, string> = { train: "by train", bus: "by bus", flight: "by flight", cab: "by road" };
const ONLY: Record<Mode, string> = { train: "the train", bus: "the bus", flight: "a flight", cab: "a road trip" };

/** The trip in a few words, e.g. "5 days by bus". */
export const tripLine = ({ days, selected }: Plan) => `${days} days${selected ? ` ${BY[selected]}` : ""}`;

/** The cheapest of the ways that cost less than the best one: they hardly leave time at the place, so they aren't put first. */
export function cheaperButLong({ cheapest, options }: Plan) {
  const best = options.find((o) => o.mode === cheapest);
  const less = options.filter((o) => best && o.available && o.perPerson < best.perPerson).sort((a, b) => a.perPerson - b.perPerson)[0];
  return less && `${ONLY[less.mode][0].toUpperCase()}${ONLY[less.mode].slice(1)} costs less, but takes ${less.hoursOneWay} hours each way.`;
}

/** Which way is cheapest and which is quickest, in one sentence. */
export function compareLine(plan: Plan) {
  const { cheapest, fastest, options } = plan;
  if (!cheapest || !fastest) return "";
  if (options.filter((o) => o.available).length === 1) return `Only ${ONLY[cheapest]} works for this trip.`;
  const long = cheaperButLong(plan);
  if (long) return `Best ${BY[cheapest]}. ${long}`;
  return cheapest === fastest ? `Cheapest and fastest ${BY[cheapest]}.` : `Cheapest ${BY[cheapest]}, fastest ${BY[fastest]}.`;
}

/**
 * Why each way of travelling can't be picked for this trip; modes that work aren't in it.
 * Known up front: no way there from this city. Once a plan is on screen it also
 * knows which ones need more days.
 */
export function blockedModes(catalog: Catalog, form: TripForm, plan: Plan | null): Partial<Record<Mode, string>> {
  const at = catalog.destinations.findIndex((d) => d.key === form.destination), dest = catalog.destinations[at];
  const blocked: Partial<Record<Mode, string>> = {};
  if (!dest) return blocked;
  const city = catalog.cities.find((c) => CITY_PREFIX + c.key === form.zone);
  // No start yet, a town or a GPS point: the ways there aren't known before there's a plan.
  const modes = city ? waysOf(city, at) : form.zone && form.zone !== HERE && form.zone !== TOWN ? dest.modes : ALL;
  for (const m of ALL) {
    if (!modes.includes(m)) {
      blocked[m] = modes.length === 0 ? `You're already in ${dest.name}.`
        : `${NONE[m]} ${dest.name}${city ? ` from ${city.label}` : ""}. Go by ${either(modes.map((x) => NAME[x]))}.`;
    }
  }
  const current = plan?.destination.key === dest.key && plan.days === form.days && plan.tier === catalog.tiers.find((t) => t.key === form.tier)?.label;
  for (const o of current ? plan.options : []) {
    if (!o.available && !blocked[o.mode] && o.reason) blocked[o.mode] = whyNot(dest.name, o);
  }
  return blocked;
}
