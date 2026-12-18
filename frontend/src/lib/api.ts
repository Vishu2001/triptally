import { CITY_PREFIX, HERE, TOWN, type Catalog, type Plan, type Suggestion, type TripForm } from "./types";

// Where the Spring Boot API lives. Locally: http://localhost:8080.
// Set at build time: on Cloudflare Pages it's the backend's https address.
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

/** Thrown for non-2xx answers; carries the API's ProblemDetail message. */
export class ApiError extends Error {}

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
    throw new ApiError(fieldErrors || problem?.detail || "Something went wrong. Please try again.");
  }
  return (res.status === 204 ? undefined : await res.json()) as T;
}

/** Exactly one starting point: a point on the map (GPS or a town), another city, or a Delhi zone. */
const start = (f: TripForm) =>
  f.zone === HERE ? { zone: null, city: null, lat: f.lat, lng: f.lng, near: f.town?.name ?? null }
  : f.zone === TOWN ? { zone: null, city: null, lat: f.town?.lat, lng: f.town?.lng, town: f.town?.name }
  : f.zone.startsWith(CITY_PREFIX) ? { zone: null, city: f.zone.slice(CITY_PREFIX.length), lat: null, lng: null }
  : { zone: f.zone, city: null, lat: null, lng: null };

const group = (f: TripForm) => ({ people: f.people, children: f.children, toddlers: f.toddlers, infants: f.infants });

export const api = {
  catalog: () => call<Catalog>("/api/catalog"),

  /** The copy of the catalog saved with the site when it was built (scripts/catalog.mjs). Missing in a local dev build. */
  savedCatalog: async () => {
    const res = await fetch("/catalog.json");
    if (!res.ok) throw new ApiError("No saved catalog.");
    return (await res.json()) as Catalog;
  },

  plan: (f: TripForm) =>
    call<Plan>("/api/plans", { ...start(f), destination: f.destination, ...group(f), days: f.days, tier: f.tier, mode: f.mode,
      skip: f.skip, extras: f.extras, startDate: f.startDate || null, oneStop: f.oneStop }),

  /** Ask for a place that isn't in the list. */
  requestPlace: (name: string) => call("/api/place-requests", { name }),

  suggest: (f: TripForm) =>
    call<Suggestion[]>("/api/suggestions", {
      ...start(f), ...group(f), days: f.days, tier: f.tier,
      vibe: f.vibe || null, budgetPerPerson: f.budgetPerPerson ? Number(f.budgetPerPerson) : null,
      startDate: f.startDate || null,
    }),
};
