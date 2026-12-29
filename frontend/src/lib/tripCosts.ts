import type { Start } from "./api";
import { cityStart, startToUrl } from "./start";
import type { CostLine, Group, ModeChoice, TripCost, WaysThere } from "./types";
import { WEEKEND_PEOPLE, WEEKEND_TIER } from "./weekendCities.mjs";

// The page of each place (app/trips/[place]) and the list of them all (app/trips): links to the plans behind the prices,
// and how the prices are said.

type LinkedTrip = Partial<Group> & { days: number; mode: ModeChoice; tier?: string; startDate?: string | null; oneStop?: boolean };

/** A plan as it is in an address. The planner reads it back (components/Planner.tsx). */
export function planToUrl(place: string, start: Record<string, string>, { people = WEEKEND_PEOPLE, days, tier = WEEKEND_TIER, mode, startDate, oneStop, ...ages }: LinkedTrip) {
  const q = new URLSearchParams({ ...start, destination: place, people: String(people), days: String(days), tier, mode });
  for (const age of ["children", "toddlers", "infants"] as const) if (ages[age]) q.set(age, String(ages[age]));
  if (startDate) q.set("date", startDate);
  if (oneStop) q.set("stops", "1");
  return q;
}

/** The address that opens the plan a price comes from: exactly that trip, so the plan shows the same price. */
export const planLink = (place: string, from: string | Start, trip: LinkedTrip) =>
  `/?${planToUrl(place, startToUrl(typeof from === "string" ? cityStart(from) : from), trip)}`;

/** The cheaper way there. */
export const cheapest = ({ land, flight }: WaysThere) => (!land || (flight && flight.perPerson < land.perPerson) ? flight : land);

/** To the nearest half: 11.4 is "11½", and 0.5 is "½". */
export function halves(n: number) {
  const rounded = Math.round(n * 2) / 2;
  return `${Math.floor(rounded) || ""}${rounded % 1 ? "½" : ""}` || "0";
}

/** A short drive in minutes, a longer one in hours: "20 minutes", "1½ hours". */
export function drive(hours: number) {
  if (hours < 0.95) return `${Math.round(hours * 12) * 5} minutes`;
  const said = halves(hours);
  return `${said} ${said === "1" ? "hour" : "hours"}`;
}

/** What there is to see or do on a day. In a plan its stops can also say how to get back, or what to book. */
export const toSee = (stops: string[]) => stops.filter((stop) => !/^Back to |permit/.test(stop));

/** Text from the API in a pattern we know, or nothing. */
const find = (text: string | undefined, pattern: RegExp) => text?.match(pattern)?.[1];

/** What a kind of cost is made of, in a few words. */
function made(group: string, lines: CostLine[], { nights, people, example }: TripCost, each: number) {
  switch (group) {
    case "Getting there & back": {
      const ticket = lines.find((l) => /^(Train|Bus|Flight): /.test(l.label));
      const seat = find(ticket?.detail, /^([^·(]+?)( seater)? *[·(]/);
      const ride = { train: seat ? `Train in ${seat}` : "Train", bus: seat ? `${seat} bus` : "Bus", flight: `${seat ?? ""} flight`.trim(), cab: "A cab from your door and back" }[example.trip.mode];
      return example.trip.mode === "cab" ? `${ride}, and meals on the way` : `${ride}, cabs at both ends, and meals on the way`;
    }
    case "Stay": return `${nights} nights in a 3-star hotel, two to a room`;
    case "Food": {
      const perDay = find(lines[0].detail, /₹([\d,]+) per day/);
      return perDay ? `Meals there, about ₹${perDay} a day` : "Meals there";
    }
    case "Local travel": return `A cab with a driver for sightseeing, shared by ${people}`;
    case "Sightseeing": return "Entry tickets and activities";
    case "Buffer": return `${find(lines[0].detail, /^(\d+%)/) ?? "A little"} extra, for tips, water and surprises`;
    default: return each > 0 ? lines.map((l) => l.label).join(", ") : "";
  }
}

/** What the example costs each of them, a line for each kind of cost, biggest first. The lines add up to its price. */
export function billOf(cost: TripCost) {
  const { lines, perPerson } = cost.example.trip;
  const kinds = [...new Set(lines.map((l) => l.group))].map((group) => {
    const its = lines.filter((l) => l.group === group);
    const share = its.reduce((sum, l) => sum + l.amount, 0) / cost.people;
    return { group, what: made(group, its, cost, share), share, amount: Math.floor(share) };
  });
  // In whole rupees: what's left over goes to the lines that lost most by leaving out their paise.
  let left = perPerson - kinds.reduce((sum, k) => sum + k.amount, 0);
  for (const kind of [...kinds].sort((a, b) => b.share % 1 - (a.share % 1))) if (left-- > 0) kind.amount++;
  return kinds.sort((a, b) => b.amount - a.amount);
}
