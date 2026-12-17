import { CITY_PREFIX, type Catalog, type Mode, type Plan, type TravelOption, type TripForm } from "./types";

const NAME: Record<Mode, string> = { train: "train", bus: "bus", flight: "flight", cab: "road trip" };
const NONE: Record<Mode, string> = { train: "There's no train to", bus: "There's no bus to", flight: "There are no flights to", cab: "There's no road trip to" };
const ALL = Object.keys(NAME) as Mode[];

const list = (words: string[]) => (words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} or ${words.at(-1)}`);

/** How many days this way of travelling needs, when the trip is too short for it. */
export const daysNeeded = (o: TravelOption) => Number(o.reason?.match(/needs at least (\d+) days/)?.[1]) || null;

/**
 * Why each way of travelling can't be picked for this trip; modes that work aren't in it.
 * Known up front: no route there, or only trains from this city. Once a plan is on screen it also
 * knows which ones need more days.
 */
export function blockedModes(catalog: Catalog, form: TripForm, plan: Plan | null): Partial<Record<Mode, string>> {
  const dest = catalog.destinations.find((d) => d.key === form.destination);
  const blocked: Partial<Record<Mode, string>> = {};
  if (form.zone.startsWith(CITY_PREFIX)) {
    const city = catalog.cities.find((c) => CITY_PREFIX + c.key === form.zone)?.label ?? "this city";
    for (const m of ALL) if (m !== "train") blocked[m] = `From ${city} we only have trains for now. More is coming.`;
  }
  if (!dest) return blocked;
  for (const m of ALL) {
    if (!blocked[m] && !dest.modes.includes(m)) blocked[m] = `${NONE[m]} ${dest.name}. Go by ${list(dest.modes.map((x) => NAME[x]))}.`;
  }
  const current = plan?.destination.key === dest.key && plan.days === form.days && plan.tier === catalog.tiers.find((t) => t.key === form.tier)?.label;
  for (const o of current ? plan.options : []) {
    const days = daysNeeded(o);
    if (!o.available && !blocked[o.mode] && o.reason) {
      blocked[o.mode] = days ? `${dest.name} by ${NAME[o.mode]} takes about ${Math.round(o.hoursOneWay)} hours each way. Pick ${days} days or more.` : `${o.reason}.`;
    }
  }
  return blocked;
}
