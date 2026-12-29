import { CITY_PREFIX, HERE, TOWN, type BudgetTrips, type Catalog, type CityCosts, type Group, type LongWeekends, type Plan, type Poll, type PollTrip, type Suggestion, type TripCost, type TripForm } from "./types";
import { WEEKEND_PEOPLE, WEEKEND_TIER } from "./weekendCities.mjs";

// Where the Spring Boot API lives. Locally: http://localhost:8080.
// Set at build time: on Cloudflare Pages it's the backend's https address.
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

/** Thrown for non-2xx answers; carries the API's ProblemDetail message. status: 0 when there was no answer. */
export class ApiError extends Error {
  constructor(message: string, readonly status = 0) {
    super(message);
  }
}

async function call<T = void>(path: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, body === undefined ? {} : {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Couldn't reach TripTally. Check your internet and try again.");
  }
  if (!res.ok) {
    const problem = await res.json().catch(() => null);
    const fieldErrors = problem?.errors ? Object.values(problem.errors).join(" · ") : "";
    throw new ApiError(fieldErrors || problem?.detail || "Something went wrong. Please try again.", res.status);
  }
  return (res.status === 204 ? undefined : await res.json()) as T;
}

/** Where a trip starts, as the form holds it. */
export type Start = Pick<TripForm, "zone" | "town" | "lat" | "lng">;

/** Exactly one starting point: a point on the map (GPS or a town), another city, or a Delhi zone. */
const start = (f: Start) =>
  f.zone === HERE ? { zone: null, city: null, lat: f.lat, lng: f.lng, near: f.town?.name ?? null }
  : f.zone === TOWN ? { zone: null, city: null, lat: f.town?.lat, lng: f.town?.lng, town: f.town?.name }
  : f.zone.startsWith(CITY_PREFIX) ? { zone: null, city: f.zone.slice(CITY_PREFIX.length), lat: null, lng: null }
  : { zone: f.zone, city: null, lat: null, lng: null };

/** A copy of an answer, saved with the site when it was built (scripts/). Missing in a local dev build. */
async function saved<T>(file: string): Promise<T> {
  const res = await fetch(file);
  if (!res.ok) throw new ApiError("No saved copy.");
  return (await res.json()) as T;
}

const group = (f: Group) => ({ people: f.people, children: f.children, toddlers: f.toddlers, infants: f.infants });

export const api = {
  catalog: () => call<Catalog>("/api/catalog"),

  savedCatalog: () => saved<Catalog>("/catalog.json"),

  plan: (f: TripForm) =>
    call<Plan>("/api/plans", { ...start(f), destination: f.destination, ...group(f), days: f.days, tier: f.tier, mode: f.mode,
      skip: f.skip, extras: f.extras, startDate: f.startDate || null, oneStop: f.oneStop }),

  /** The long weekends to come, with trips from this start. list: whose holidays, or null for the start's own. */
  longWeekends: (from: Start, list: string | null) =>
    call<LongWeekends>("/api/long-weekends", { ...start(from), people: WEEKEND_PEOPLE, tier: WEEKEND_TIER, list }),

  /** From one of WEEKEND_CITIES. */
  savedLongWeekends: (city: string) => saved<LongWeekends>(`/long-weekends/${city}.json`),

  /** What a trip to one place costs, from every big city. */
  tripCost: (place: string) => call<TripCost>(`/api/trip-costs/${place}`),

  /** What a trip to every place costs, from one of TRIP_CITIES. */
  cityCosts: (city: string) => call<CityCosts>(`/api/trip-costs?city=${city}`),

  savedCityCosts: (city: string) => saved<CityCosts>(`/trip-costs/from-${city}.json`),

  /** Every sensible trip from this start, for any budget and any number of days. */
  budgetTrips: (from: Start, people: number) => call<BudgetTrips>("/api/budget-trips", { ...start(from), people }),

  /** From one of TRIP_CITIES, for WEEKEND_PEOPLE. */
  savedBudgetTrips: (city: string) => saved<BudgetTrips>(`/budgets/${city}.json`),

  /** Starts a vote among friends on two to five trips. from: never the traveller's own position. */
  newPoll: (from: Start, who: Group, trips: PollTrip[]) => call<Poll>("/api/polls", { ...start(from), ...group(who), trips }),

  poll: (id: string) => call<Poll>(`/api/polls/${encodeURIComponent(id)}`),

  /** voter: made up by this browser. The same one again changes its vote, and place null takes it back. */
  vote: (id: string, voter: string, name: string, place: string | null) => call<Poll>(`/api/polls/${encodeURIComponent(id)}/votes`, { voter, name, place }),

  /** Ask for a place that isn't in the list. */
  requestPlace: (name: string) => call("/api/place-requests", { name }),

  suggest: (f: TripForm) =>
    call<Suggestion[]>("/api/suggestions", {
      ...start(f), ...group(f), days: f.days, tier: f.tier,
      vibe: f.vibe || null, budgetPerPerson: f.budgetPerPerson ? Number(f.budgetPerPerson) : null,
      startDate: f.startDate || null, mode: f.mode,
    }),
};
