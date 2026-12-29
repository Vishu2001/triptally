import type { Town } from "./towns";

/** Where someone is, in the words people use themselves: "Whitefield", or "Near Gaur City" where nothing else has a name. */
export type Spot = {
  /** Missing in the middle of a small town, where the town's own name says it all, and when the position is too rough. */
  area?: string;
  /** The bigger part of the city around the area, where there is one: "Whitefield" for a housing society there. */
  around?: string;
  town: Town;
};

/** A position this far off, in metres, can be in the next town: without satellites or known Wi-Fi around, a browser only knows the region. */
export const ROUGH = 2000;

/** public/areas/<file>.json, from © OpenStreetMap contributors. */
type Square = {
  /** The last one: how the list of cities knows it, if it's one of the main cities. */
  towns: [name: string, state: string, lat: number, lng: number, start?: string][];
  /** A line for each area, "name|north|east|kind|town", counted from the corner of the square in steps of 0.0001°. With "|height|width", half of each, where its size is known; a town has "|reach". */
  areas: string;
};

const SOCIETY = 0, SUBURB = 3, TOWN = 6;
/** How far from its middle each kind of area usually reaches, in metres: housing society, neighbourhood, quarter, suburb, village, hamlet. */
const REACH = [80, 390, 600, 1200, 670, 350];
/** Next to something with a name is still a good way to say where you are, up to here. */
const NEXT_TO = 2500, NEXT_TO_SOCIETY = 500;
/** The size of a housing society is that of a box around it, so only its middle is surely in it, and only for a position this exact. */
const MIDDLE = 0.6, EXACT = 120;
/** A suburb this close is the one an area is part of. Neighbourhoods can have a suburb next door that they aren't part of. */
const PART_OF = 800, SOCIETY_PART_OF = 1200;
/** One step north, in metres. A step east is shorter, the more so the further north. */
const STEP = 11.12;

/** away: metres from its edge, or from its middle where the size isn't known. deep: 0 in the middle, 1 at the edge. */
type Found = { name: string; kind: number; town: number; away: number; deep: number; size: number };

/**
 * The area a point on the map is in, and its town or city. It's looked up here in the browser, in one small file for the
 * 50 km around the point: the point itself isn't sent anywhere for it.
 * @param within how far off the point can be, in metres
 */
export async function areaAt(lat: number, lng: number, within: number): Promise<Spot | undefined> {
  const south = Math.floor(lat * 2), west = Math.floor(lng * 2);
  const load = () => fetch(`/areas/${south}-${west}.json`, { signal: AbortSignal.timeout(8000) });
  const square: Square | null = await load().catch(load).then((res) => (res.ok ? res.json() : null)).catch(() => null);
  if (!square) return undefined;

  const y = (lat - south / 2) * 1e4, x = (lng - west / 2) * 1e4, perLng = Math.cos((lat * Math.PI) / 180);
  let here: Found | undefined, next: Found | undefined, nearest: Found | undefined;
  const suburbs: Found[] = [];
  for (const line of square.areas.split("\n")) {
    const [name, north, east, kindOf, town, high, wide] = line.split("|"), kind = Number(kindOf);
    const up = Math.abs(y - Number(north)), across = Math.abs(x - Number(east)) * perLng;
    let away = Math.hypot(up, across) * STEP, size = kind === TOWN ? Number(high) * STEP : REACH[kind], deep = away / size;
    if (wide) {
      const h = Number(high), w = Number(wide) * perLng;
      away = Math.hypot(Math.max(0, up - h), Math.max(0, across - w)) * STEP;
      size = Math.max(h, w) * STEP;
      deep = Math.max(up / h, across / w);
    }
    const found = { name, kind, town: Number(town), away, deep, size };
    if (!nearest || away < nearest.away) nearest = found;
    if (kind === SOCIETY ? deep <= MIDDLE && within <= EXACT : deep <= 1) {
      if (!here || closer(found, here)) here = found;
    } else if (away <= (kind === SOCIETY ? NEXT_TO_SOCIETY : NEXT_TO) && (!next || away < next.away)) next = found;
    if (kind === SUBURB && away <= SOCIETY_PART_OF) suburbs.push(found);
  }
  const best = here ?? next;
  if (!nearest) return undefined;
  const [name, state, townLat, townLng, start] = square.towns[(best ?? nearest).town];
  const town: Town = { name, state, lat: townLat, lng: townLng, also: [], start };
  if (!best || best.name === name || within >= ROUGH) return { town };
  const suburb = best.kind === SUBURB ? undefined : suburbs
    .filter((s) => s.town === best.town && s.name !== best.name && s.name !== name && s.away <= (best.kind === SOCIETY ? SOCIETY_PART_OF : PART_OF))
    .sort((a, b) => a.away - b.away)[0];
  return { area: here ? best.name : `Near ${best.name}`, around: suburb?.name, town };
}

/** Of two areas that both hold the point: a housing society before a neighbourhood, the smaller of two societies, else the one it's deeper inside of. */
function closer(a: Found, b: Found) {
  if ((a.kind === SOCIETY) !== (b.kind === SOCIETY)) return a.kind === SOCIETY;
  return a.kind === SOCIETY ? a.size < b.size : a.deep < b.deep;
}
