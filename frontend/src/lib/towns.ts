import { plain } from "./search";

/** A town or city of India to start from that has no page in the catalog: its trips use the nearest city's stations. */
export type Town = { name: string; state: string; lat: number; lng: number; also: string[] };

/** A row of public/towns.json: name, state, lat, lng, then other names. From © OpenStreetMap contributors. */
type Row = [string, string, number, number, ...string[]];

/** Not every point on the map is near a town we know. */
const NEARBY_KM = 40;

let list: Promise<Town[]> | undefined;

/** Over 4,000 towns, so they're only fetched once a starting place is being picked. */
export function loadTowns(): Promise<Town[]> {
  list ??= fetch("/towns.json", { signal: AbortSignal.timeout(10000) })
    .then((res) => (res.ok ? (res.json() as Promise<Row[]>) : Promise.reject(new Error("No towns"))))
    .then((rows) => rows.map(([name, state, lat, lng, ...also]) => ({ name, state, lat, lng, also })));
  list.catch(() => { list = undefined; }); // the next time asks again
  return list;
}

/** The town a point on the map is in, or the closest one. Worked out in the browser: the point isn't sent anywhere for it. */
export async function nearestTown(lat: number, lng: number): Promise<Town | undefined> {
  const towns = await loadTowns().catch(() => []);
  const perLng = Math.cos((lat * Math.PI) / 180);
  let best: Town | undefined, least = NEARBY_KM / 111;
  for (const t of towns) {
    const away = Math.hypot(t.lat - lat, (t.lng - lng) * perLng);
    if (away < least) { least = away; best = t; }
  }
  return best;
}

/** A town in a share link: "Taliparamba" and "12.037,75.36", the middle of the town. */
export const townToUrl = (t: Town): Record<string, string> => ({ town: t.name, at: `${t.lat},${t.lng}` });

export function townFromUrl(q: URLSearchParams): Town | undefined {
  const name = q.get("town")?.trim() ?? "", at = q.get("at")?.match(/^(\d{1,2}(?:\.\d{1,4})?),(\d{2,3}(?:\.\d{1,4})?)$/);
  // Only a name: this text comes from a link anyone could have written.
  if (!at || !/^[\p{L}\p{M}\p{N} .'’()/-]{2,60}$/u.test(name) || plain(name) === " ") return undefined;
  const lat = Number(at[1]), lng = Number(at[2]);
  return lat >= 6 && lat <= 38 && lng >= 68 && lng <= 98 ? { name, state: "", lat, lng, also: [] } : undefined;
}
