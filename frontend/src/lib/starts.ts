import { CITY_PREFIX, type Catalog } from "./types";

/** hidden: only comes up in a search. */
export type Start = { value: string; label: string; hidden?: boolean };

/** Delhi's centre, which stands for the whole city in the list. */
const DELHI = "central";
/** Cities of their own, though the catalog counts them with Delhi. */
const NEXT_TO_DELHI = ["noida", "gurgaon"];

/**
 * Other things people type for a starting point: old names, stations, and towns close by
 * ("near ...": the same cities "Use my current location" would pick for them).
 */
const ALSO: Record<string, string[]> = {
  central: ["New Delhi", "Central Delhi", "Delhi NCR", "Connaught Place", "Old Delhi", "Chandni Chowk", "Karol Bagh"],
  noida: ["near Greater Noida", "near Ghaziabad"],
  gurgaon: ["Gurgaon", "near Manesar"],
  south: ["Lajpat Nagar", "near Faridabad"],
  west: ["Rajouri Garden"],
  [CITY_PREFIX + "mumbai"]: ["Bombay", "near Thane", "near Navi Mumbai"],
  [CITY_PREFIX + "bengaluru"]: ["Bangalore"],
  [CITY_PREFIX + "chennai"]: ["Madras"],
  [CITY_PREFIX + "kolkata"]: ["Calcutta", "near Howrah"],
  [CITY_PREFIX + "hyderabad"]: ["Secunderabad"],
  [CITY_PREFIX + "pune"]: ["Poona", "near Pimpri Chinchwad"],
  [CITY_PREFIX + "ahmedabad"]: ["Amdavad", "near Gandhinagar"],
  [CITY_PREFIX + "chandigarh"]: ["near Mohali", "near Panchkula"],
  [CITY_PREFIX + "varanasi"]: ["Banaras", "Benares", "Kashi"],
  [CITY_PREFIX + "indore"]: ["near Ujjain"],
  [CITY_PREFIX + "guwahati"]: ["Gauhati"],
  [CITY_PREFIX + "kochi"]: ["Cochin", "Ernakulam"],
  [CITY_PREFIX + "bhubaneswar"]: ["near Cuttack"],
  [CITY_PREFIX + "vadodara"]: ["Baroda", "near Anand"],
  [CITY_PREFIX + "visakhapatnam"]: ["Vizag"],
  [CITY_PREFIX + "vijayawada"]: ["near Guntur"],
  [CITY_PREFIX + "raipur"]: ["near Bhilai"],
  [CITY_PREFIX + "prayagraj"]: ["Allahabad"],
  [CITY_PREFIX + "thiruvananthapuram"]: ["Trivandrum"],
};

/** Every city, A to Z. Delhi's areas come up when searched for: they make the cab fare to the station more exact. */
export const starts = (catalog: Catalog): Start[] => [
  ...catalog.zones.map((z) => ({
    value: z.key,
    label: z.key === DELHI ? "Delhi" : z.label,
    hidden: z.key !== DELHI && !NEXT_TO_DELHI.includes(z.key),
  })),
  ...catalog.cities.map((c) => ({ value: CITY_PREFIX + c.key, label: c.label })),
].sort((a, b) => a.label.localeCompare(b.label));

const plain = (s: string) => ` ${s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim()}`;

/** Does any word start with what was typed? Returns the other name that matched ("" when it's the label itself), or null. */
export function matchStart(start: Start, typed: string): string | null {
  const q = plain(typed);
  if (q === " " || plain(start.label).includes(q)) return "";
  return (ALSO[start.value] ?? []).find((name) => plain(name.replace(/^near /, "")).includes(q)) ?? null;
}
