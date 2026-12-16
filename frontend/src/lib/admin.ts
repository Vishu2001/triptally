// The price editor's calls to /api/admin (see AdminCatalogController and AdminFaresController). Every call carries the
// admin token; the server refuses anything without it.

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

/** A catalog document: plain JSON, edited field by field. */
export type CatalogJson = Record<string, unknown>;

export type CatalogDocument = { version: number; checkedOn: string; note: string; createdAt: string; catalog: CatalogJson };
export type CatalogVersion = { version: number; checkedOn: string; note: string; createdAt: string };

/** One flight route's newest nightly check, beside the fare in use (both one way, cheapest seat). */
export type FareSuggestion = {
  destination: string; name: string; current: number; found: number | null; daysSeen: number; checkedOn: string;
  status: "ACCEPTED" | "HELD" | "TOO_FEW"; ready: boolean;
};
export type FaresView = { enabled: boolean; autoApply: boolean; routes: FareSuggestion[] };

/** A place visitors asked for, and how many times. */
export type PlaceRequest = { key: string; name: string; times: number; lastAsked: string };

export class AdminError extends Error {
  constructor(message: string, readonly status: number, readonly problems: string[] = []) {
    super(message);
  }
}

async function call<T>(token: string, path: string, method = "GET", body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}/api/admin${path}`, {
      method,
      headers: { Authorization: `Bearer ${token}`, ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new AdminError("Couldn't reach the TripTally server.", 0);
  }
  if (!res.ok) {
    const problem = await res.json().catch(() => null);
    const fields = problem?.errors ? Object.values(problem.errors).join(" · ") : "";
    throw new AdminError(fields || problem?.detail || `Request failed (${res.status})`, res.status, problem?.problems ?? []);
  }
  return res.json() as Promise<T>;
}

export const admin = {
  live: (token: string) => call<CatalogDocument>(token, "/catalog"),
  save: (token: string, catalog: CatalogJson, checkedOn: string, note: string) =>
    call<CatalogDocument>(token, "/catalog", "PUT", { catalog, checkedOn, note }),
  history: (token: string) => call<CatalogVersion[]>(token, "/catalog/versions"),
  restore: (token: string, version: number) => call<CatalogDocument>(token, `/catalog/versions/${version}/restore`, "POST"),
  places: (token: string) => call<PlaceRequest[]>(token, "/place-requests"),
  placeDone: (token: string, key: string) => call<PlaceRequest[]>(token, "/place-requests/done", "POST", { key }),
  fares: (token: string) => call<FaresView>(token, "/fares"),
  checkFares: (token: string) => call<FaresView>(token, "/fares/check", "POST"),
  applyFares: (token: string) => call<FaresView>(token, "/fares/apply", "POST"),
};

// Reading and writing one value deep inside the document, e.g. ["destinations", 3, "hotelPerNight", "standard"].
export type Path = (string | number)[];
type Node = Record<string | number, unknown>;

export function getAt(doc: unknown, path: Path): unknown {
  return path.reduce<unknown>((node, key) => (node == null ? undefined : (node as Node)[key]), doc);
}

/** A copy of the document with one value changed (the original is left alone). */
export function setAt<T>(doc: T, path: Path, value: unknown): T {
  const copy = structuredClone(doc);
  let node = copy as Node;
  for (const key of path.slice(0, -1)) node = node[key] as Node;
  node[path[path.length - 1]] = value;
  return copy;
}
