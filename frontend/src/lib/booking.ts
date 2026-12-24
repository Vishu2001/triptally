import type { PhotoName } from "@/components/Photo";
import { addDays } from "./dates";
import { STAY_PHOTOS } from "./format";
import { hasChildren } from "./party";
import type { CostLine, Plan, TravelOption } from "./types";

// Where to book each part of a plan. Every link opens a public search page (checked by hand),
// already pointed at the route or place where the site allows it. Links carry only the route,
// the place and the group size: never anything personal.

export type BookingLink = { photo: PhotoName; what: string; site: string; url: string };

/** Station, stand and airport names from the catalog → the city name booking sites search for. */
const PLACE_CITY: Record<string, string> = {
  "Bhuntar (Kullu) Airport": "Kullu",
  "Gaggal (Kangra) Airport": "Dharamshala",
  "New Jalpaiguri (NJP)": "New Jalpaiguri",
  "Jaipur Sindhi Camp": "Jaipur",
  "Agra Idgah bus stand": "Agra",
  "Panaji (Goa) bus stand": "Goa",
  // redBus lists McLeod Ganj buses under Dharamshala, 10 km below it.
  "McLeod Ganj bus stand": "Dharamshala",
};

function cityOf(place: string) {
  return PLACE_CITY[place]
    ?? place.replace(/\s*\(.*?\)/g, "").replace(/\s+(Airport|Junction|Cantt|City|ISBT|bus stand)$/i, "").trim();
}

/** What Booking.com should search for a destination's hotels. */
const STAY_SEARCH: Record<string, string> = { leh: "Leh", corbett: "Jim Corbett National Park", mcleodganj: "McLeod Ganj" };

/** Booking.com star filter per travel style (Backpacker stays are homestays and hostels: no filter). */
const STARS: Record<string, number> = { Comfort: 3, Premium: 4, Luxury: 5 };

const slug = (city: string) => city.toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "");

/** The trip's starting city as booking sites know it. */
export const startCity = (plan: Plan) => plan.startName;

/** Nights spent travelling, each way: what's left of the trip's nights after the hotel's. */
const travelNights = (plan: Plan, option: TravelOption) => (plan.days - 1 - option.nights) / 2;

/** " on 2026-12-20 through 2026-12-24" once the traveller has picked dates. */
const flightDates = (plan: Plan, option: TravelOption) =>
  plan.startDate ? ` on ${plan.startDate} through ${addDays(plan.startDate, plan.days - 1 - travelNights(plan, option))}` : "";

/** The booking link for one line of the bill, or null when it's paid on the spot (cabs to the station, food...). */
export function linkFor(line: CostLine, plan: Plan, option: TravelOption): BookingLink | null {
  const leg = line.label.match(/^(Train|Bus|Flight): (.+) → (.+)$/);
  if (leg) {
    const [, mode, from, to] = leg;
    if (mode === "Train") {
      return { photo: "train", what: `Train tickets, ${from} to ${to}`, site: "IRCTC", url: "https://www.irctc.co.in/nget/train-search" };
    }
    if (mode === "Flight") {
      // The airport's city, not always the traveller's: from Ludhiana people fly out of Chandigarh.
      const q = encodeURIComponent(`Flights from ${cityOf(from)} to ${cityOf(to)}${flightDates(plan, option)}`);
      return { photo: "flight", what: `Flights, ${cityOf(from)} to ${cityOf(to)}`, site: "Google Flights", url: `https://www.google.com/travel/flights?q=${q}` };
    }
    return {
      photo: "bus", what: `Buses, ${startCity(plan)} to ${cityOf(to)}`, site: "redBus",
      url: `https://www.redbus.in/bus-tickets/${slug(startCity(plan))}-to-${slug(cityOf(to))}`,
    };
  }
  if (option.mode === "cab" && line.group === "Getting there & back" && line.label.startsWith("Road trip")) {
    return { photo: "cab", what: `Outstation cab to ${plan.destination.name}`, site: "Savaari", url: "https://www.savaari.com/" };
  }
  if (line.group === "Stay") {
    const rooms = [...line.detail.split(" · ")[0].matchAll(/(\d+) ×/g)].reduce((n, m) => n + Number(m[1]), 0) || 1;
    const params = new URLSearchParams({
      ss: STAY_SEARCH[plan.destination.key] ?? plan.destination.name,
      group_adults: String(plan.people - plan.children - plan.toddlers - plan.infants),
      no_rooms: String(rooms),
    });
    if (hasChildren(plan)) {
      params.set("group_children", String(plan.children + plan.toddlers + plan.infants));
      // It asks for each child's age: the middle of ours.
      const ages = [[plan.children, 8], [plan.toddlers, 3], [plan.infants, 1]];
      for (const [count, age] of ages) for (let i = 0; i < count; i++) params.append("age", String(age));
    }
    if (plan.startDate) {
      const checkIn = addDays(plan.startDate, travelNights(plan, option));
      params.set("checkin", checkIn);
      params.set("checkout", addDays(checkIn, option.nights));
    }
    const stars = STARS[plan.tier];
    if (stars) params.set("nflt", `class=${stars}`);
    return {
      photo: STAY_PHOTOS[plan.tier] ?? "hotel", what: `${stars ? `${stars}★ hotels` : "Stays"} in ${plan.destination.name}`, site: "Booking.com",
      url: `https://www.booking.com/searchresults.html?${params}`,
    };
  }
  return null;
}

/** Everything bookable in this plan, in the order you'd book it: travel first, then the stay. */
export const bookingLinks = (plan: Plan, option: TravelOption) =>
  option.lines.map((l) => linkFor(l, plan, option)).filter((l): l is BookingLink => l !== null);
