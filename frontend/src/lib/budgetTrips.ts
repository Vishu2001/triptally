import { api, type Start } from "./api";
import { inr } from "./format";
import { cityStart, startFromUrl, startToUrl } from "./start";
import { MAX_PEOPLE, type BudgetTrips, type Mode } from "./types";
import { TRIP_CITIES, WEEKEND_PEOPLE } from "./weekendCities.mjs";

// "Where can we go for this much?" (app/budget-trips). One answer from the API holds every sensible trip from a city:
// what's picked from it for a budget and a number of days is worked out here, so nothing is asked again meanwhile.

/** The budgets the road has a stop at, in rupees for each person: closer together where a little more opens the most places. */
export const BUDGETS = [
  ...Array.from({ length: 17 }, (_, i) => 2000 + i * 500), ...Array.from({ length: 10 }, (_, i) => 11000 + i * 1000),
  22500, 25000, 30000, 35000, 40000, 50000,
];
export const LEAST_DAYS = 2, MOST_DAYS = 7;

/** What someone asks for. days: the most they have, from leaving home to being back. */
export type Wish = { budget: number; days: number; people: number };
export const FIRST_WISH: Wish = { budget: 5000, days: 4, people: WEEKEND_PEOPLE };

/** One trip to a place: how they go, how long they stay, and how they sleep (tier). */
export type BudgetTrip = {
  destination: string; name: string; goodMonths: number[];
  mode: Mode; hoursOneWay: number; about: boolean;
  nights: number; days: number; tight: boolean; easierDays: number;
  tier: string; price: number;
};

/** They leave one evening and are back on a morning: a night on the way each time. */
export const byNight = ({ nights, days }: { nights: number; days: number }) => days > nights + 1;

/** Going by day takes half of the first day and half of the last. By night it takes neither. */
const daysThere = (t: { nights: number; days: number }) => t.nights + Number(byNight(t));

/** The travel styles, best first, and what each is worth against a longer stay (see worth). */
const STYLES: Record<string, number> = { premium: 2, luxury: 1.5, standard: 1, budget: 0 };
const LONG_WAY = 14;

/**
 * How good a trip is, whatever it costs. A second day there is worth more than a better hotel, a third one isn't.
 * After fourteen hours on the way every hour takes something off, so who can pay for the flight then flies.
 */
const worth = (t: BudgetTrip) => 1.6 * Math.log2(daysThere(t)) + STYLES[t.tier] - 0.07 * Math.max(0, t.hoursOneWay - LONG_WAY);

const everyTrip = ({ destination, name, goodMonths, ways }: BudgetTrips["places"][number], days: number): BudgetTrip[] =>
  ways.flatMap(({ mode, hoursOneWay, about, stays }) => stays.filter((s) => s.days <= days).flatMap((s) =>
    Object.keys(STYLES).filter((tier) => tier in s.prices).map((tier) => ({
      destination, name, goodMonths, mode, hoursOneWay, about, nights: s.nights, days: s.days, tight: s.tight, easierDays: s.easierDays, tier, price: s.prices[tier],
    }))));

const byPrice = (a: { price: number }, b: { price: number }) => a.price - b.price;

/** The best of these trips that the budget pays for. */
const bestFor = (trips: BudgetTrip[], budget: number) =>
  trips.filter((t) => t.price <= budget).sort((a, b) => worth(b) - worth(a) || a.price - b.price)[0];

export type Picked = {
  /** The places that fit, by how they'd sleep: the best style first, and in each the cheapest first. */
  groups: { tier: string; trips: BudgetTrip[] }[];
  fits: number;
  /** Out of reach for a little money: a few, the closest first. */
  over: BudgetTrip[];
  /** Possible in these days, but only in a hurry. */
  tight: BudgetTrip[];
};

/** How far over the budget is still a little: more when there's little to choose from. */
const LITTLE_MORE = 1.15, MORE = 1.5, FEW = 6;

export function pick({ places }: BudgetTrips, { budget, days }: Pick<Wish, "budget" | "days">): Picked {
  const fits: BudgetTrip[] = [], over: BudgetTrip[] = [], tight: BudgetTrip[] = [];
  for (const place of places) {
    const trips = everyTrip(place, days), calm = trips.filter((t) => !t.tight), best = bestFor(calm, budget);
    if (best) {
      fits.push(best);
      continue;
    }
    const [next] = calm.sort(byPrice), hurried = bestFor(trips, budget);
    if (next && next.price <= budget * MORE) over.push(next);
    else if (hurried) tight.push(hurried);
  }
  const most = budget * (fits.length < FEW ? MORE : LITTLE_MORE);
  return {
    groups: Object.keys(STYLES).map((tier) => ({ tier, trips: fits.filter((t) => t.tier === tier).sort(byPrice) })).filter((g) => g.trips.length > 0),
    fits: fits.length,
    over: over.filter((t) => t.price <= most).sort(byPrice).slice(0, FEW),
    tight: tight.sort(byPrice).slice(0, FEW),
  };
}

/** The least a trip without any hurry costs, for each place that can be reached in these days. Cheapest first. */
export const cheapestTrips = ({ places }: BudgetTrips, days: number) =>
  places.flatMap((place) => everyTrip(place, days).filter((t) => !t.tight).sort(byPrice)[0] ?? []).sort(byPrice);

/** The page's title. name: of the city the trips start from. */
export const titleFrom = (name: string | null) => `Budget trips from ${name ?? "your city"}: where to go for ${inr(FIRST_WISH.budget)}`;

/** The page of a big city: /budget-trips/delhi. */
export const slugOf = (city: string) => (city === "central" ? "delhi" : city);
export const cityOfSlug = (slug: string) => TRIP_CITIES.find(([key]) => slugOf(key) === slug)?.[0];
export const cityOf = (start: Start | null) => TRIP_CITIES.find(([key]) => cityStart(key).zone === start?.zone)?.[0];

/** The address of a start and a wish, so a shared link opens the same. What's as it was at first isn't in it. */
export function toUrl(start: Start | null, wish: Wish) {
  const city = cityOf(start);
  const changed = (Object.keys(FIRST_WISH) as (keyof Wish)[]).filter((key) => wish[key] !== FIRST_WISH[key]).map((key) => [key, String(wish[key])]);
  const q = new URLSearchParams({ ...(start && !city && startToUrl(start)), ...Object.fromEntries(changed) }).toString();
  return `/budget-trips${city ? `/${slugOf(city)}` : ""}${q && `?${q}`}`;
}

export function fromUrl(): { start: Start | null; wish: Wish } {
  const q = new URLSearchParams(window.location.search), slug = window.location.pathname.split("/")[2] ?? "", city = cityOfSlug(slug);
  const number = (key: keyof Wish, least: number, most: number) => {
    const n = Number.parseInt(q.get(key) ?? "", 10);
    return n > 0 ? Math.min(Math.max(n, least), most) : FIRST_WISH[key];
  };
  const budget = number("budget", BUDGETS[0], BUDGETS[BUDGETS.length - 1]);
  return {
    start: city ? cityStart(city) : startFromUrl(q),
    wish: { budget: BUDGETS.findLast((b) => b <= budget) ?? BUDGETS[0], days: number("days", LEAST_DAYS, MOST_DAYS), people: number("people", 1, MAX_PEOPLE) },
  };
}

/** The copy saved with the site: only the big cities have one, for the usual number of friends. */
export async function savedCopy(start: Start, people: number) {
  const city = people === WEEKEND_PEOPLE && cityOf(start);
  return city ? api.savedBudgetTrips(city).catch(() => null) : null;
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** The months a place is at its best, from the first to the last: [1, 2, 10, 11, 12] is "October to February". */
export function season(months: number[]) {
  const first = months.find((m) => !months.includes(m === 1 ? 12 : m - 1));
  if (!first) return "";
  let last = first;
  while (months.includes((last % 12) + 1)) last = (last % 12) + 1;
  return `${MONTHS[first - 1]} to ${MONTHS[last - 1]}`;
}
