import { api, type Start } from "./api";
import { addDays, daysBetween } from "./dates";
import { BY } from "./modes";
import { townFromUrl, townToUrl } from "./towns";
import { CITY_PREFIX, TOWN, type LongWeekend, type WeekendTrip } from "./types";
import { WEEKEND_CITIES, WEEKEND_PEOPLE, WEEKEND_TIER } from "./weekendCities.mjs";

// The long weekends page (app/long-weekends-2027): its address, its data, and how dates and trips are said.

/** A city's key ("mumbai", or "central" for Delhi) as the start of a trip. */
export const cityStart = (key: string): Start => ({ zone: key === "central" ? key : CITY_PREFIX + key });

/** A start as it is in an address. */
export const startToUrl = ({ zone, town }: Start): Record<string, string> =>
  town ? townToUrl(town) : zone.startsWith(CITY_PREFIX) ? { city: zone.slice(CITY_PREFIX.length) } : { zone };

/** The page's address holds the start and the list, so a shared link opens the same. */
export const toUrl = (start: Start | null, list: string | null) => {
  const q = new URLSearchParams({ ...(start && startToUrl(start)), ...(list && { list }) }).toString();
  return "/long-weekends-2027" + (q && `?${q}`);
};

export function fromUrl(): { start: Start | null; list: string | null } {
  const q = new URLSearchParams(window.location.search);
  const town = townFromUrl(q), key = q.get("city") ?? q.get("zone") ?? "";
  const start = town ? { zone: TOWN, town } : !/^[a-z]+$/.test(key) ? null : q.has("city") ? { zone: CITY_PREFIX + key } : { zone: key };
  return { start, list: start && q.get("list") };
}

/** The copy saved with the site: only the big cities have one. */
export async function savedCopy(start: Start) {
  const city = WEEKEND_CITIES.find(([key]) => cityStart(key).zone === start.zone)?.[0];
  return city ? api.savedLongWeekends(city).catch(() => null) : null;
}

/** The address that opens a trip's plan. */
export const tripLink = (trip: WeekendTrip, start: Start) =>
  `/?${new URLSearchParams({
    ...startToUrl(start), destination: trip.destination, people: String(WEEKEND_PEOPLE), days: String(trip.days), tier: WEEKEND_TIER, mode: trip.mode, date: trip.start,
  })}`;

// Spelt out here rather than by the browser: the page is built somewhere else, and both have to write the same.
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const month = (iso: string) => MONTHS[Number(iso.slice(5, 7)) - 1];
export const dayOfMonth = (iso: string) => Number(iso.slice(8));
export const weekday = (iso: string) => WEEKDAYS[new Date(`${iso}T00:00Z`).getUTCDay()];

/** "23 to 26 January", "31 July to 2 August". */
export const daySpan = (from: string, to: string) =>
  `${dayOfMonth(from)}${month(from) === month(to) ? "" : ` ${month(from)}`} to ${dayOfMonth(to)} ${month(to)}`;

/** Whose holidays a list has. */
export const listName = (list: string) => (list === "India" ? "India (central government)" : list);

/** "27 December 2026" */
export const fullDate = (iso: string) => `${dayOfMonth(iso)} ${month(iso)} ${iso.slice(0, 4)}`;

const count = (n: number, what: string) => `${n} ${what}${n === 1 ? "" : "s"}`;

export const daysOff = ({ days, leaves }: LongWeekend) => `${days} days off${leaves.length ? ` for ${count(leaves.length, "leave")}` : ", no leave"}`;

/** How they get there, and how long it takes or when they leave: "by night train on Friday", "by road, 6 hours". */
export function tripWay(trip: WeekendTrip, weekend: LongWeekend) {
  const byNight = trip.start < weekend.from;
  const used = daysBetween(byNight ? weekend.from : trip.start, addDays(trip.start, trip.days - 1)) + 1;
  const way = byNight ? `${BY[trip.mode].replace("by ", "by night ")} on ${weekday(trip.start)}` : `${BY[trip.mode]}, ${count(Math.round(trip.hoursOneWay), "hour")}`;
  return used === weekend.days ? way : `${used} days, ${way}`;
}
