import type { Start } from "./api";
import { townFromUrl, townToUrl } from "./towns";
import { CITY_PREFIX, TOWN } from "./types";

// Where a trip starts, as the pages with ideas keep it in their address.

/** A city's key ("mumbai", or "central" for Delhi) as the start of a trip. */
export const cityStart = (key: string): Start => ({ zone: key === "central" ? key : CITY_PREFIX + key });

/** A start as it is in an address. */
export const startToUrl = ({ zone, town }: Start): Record<string, string> =>
  town ? townToUrl(town) : zone.startsWith(CITY_PREFIX) ? { city: zone.slice(CITY_PREFIX.length) } : { zone };

export function startFromUrl(q: URLSearchParams): Start | null {
  const town = townFromUrl(q), key = q.get("city") ?? q.get("zone") ?? "";
  return town ? { zone: TOWN, town } : !/^[a-z]+$/.test(key) ? null : q.has("city") ? { zone: CITY_PREFIX + key } : { zone: key };
}
