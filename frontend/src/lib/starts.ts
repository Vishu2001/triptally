import { CITY_PREFIX, type Catalog } from "./types";

export type Start = { value: string; label: string };

/**
 * Other things people type for a starting point: old names, stations, and towns close by
 * ("near ...": the same cities "Use my current location" would pick for them).
 */
const ALSO: Record<string, string[]> = {
  central: ["New Delhi", "Connaught Place", "Old Delhi", "Chandni Chowk"],
  noida: ["near Greater Noida", "near Ghaziabad"],
  gurgaon: ["Gurgaon", "near Manesar"],
  south: ["near Faridabad"],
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

export const startGroups = (catalog: Catalog): { name: string; starts: Start[] }[] => [
  { name: "Delhi NCR", starts: catalog.zones.map((z) => ({ value: z.key, label: z.label })) },
  { name: "Other cities (trains for now)", starts: catalog.cities.map((c) => ({ value: CITY_PREFIX + c.key, label: c.label })) },
];

const plain = (s: string) => ` ${s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim()}`;

/** Does any word start with what was typed? Returns the other name that matched ("" when it's the label itself), or null. */
export function matchStart(start: Start, typed: string): string | null {
  const q = plain(typed);
  if (q === " " || plain(start.label).includes(q)) return "";
  return (ALSO[start.value] ?? []).find((name) => plain(name.replace(/^near /, "")).includes(q)) ?? null;
}
