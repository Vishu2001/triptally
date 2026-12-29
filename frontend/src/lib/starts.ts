import { match } from "./search";
import type { Town } from "./towns";
import { CITY_PREFIX, type Catalog } from "./types";

/** hidden: only comes up in a search. */
type Start = { value: string; label: string; also: string[]; hidden?: boolean };

/** Delhi's centre, which stands for the whole city in the list. */
export const DELHI = "central";
/** Cities of their own, though the catalog counts them with Delhi. */
const NEXT_TO_DELHI = ["noida", "gurgaon"];

/** Other things people type for a starting point: old names, and parts of a city. */
const ALSO: Record<string, string[]> = {
  central: ["New Delhi", "Central Delhi", "Delhi NCR", "Connaught Place", "Old Delhi", "Chandni Chowk", "Karol Bagh"],
  gurgaon: ["Gurgaon"], south: ["Lajpat Nagar"], west: ["Rajouri Garden"],
};
const CITY_ALSO: Record<string, string[]> = {
  mumbai: ["Bombay"], bengaluru: ["Bangalore"], chennai: ["Madras"], kolkata: ["Calcutta"], hyderabad: ["Secunderabad"], pune: ["Poona"],
  ahmedabad: ["Amdavad"], varanasi: ["Banaras", "Benares", "Kashi"], guwahati: ["Gauhati"], kochi: ["Cochin", "Ernakulam"],
  vadodara: ["Baroda"], visakhapatnam: ["Vizag"], prayagraj: ["Allahabad"], thiruvananthapuram: ["Trivandrum"],
  kannur: ["Cannanore"], kozhikode: ["Calicut"], thrissur: ["Trichur"], palakkad: ["Palghat"], kollam: ["Quilon"], alappuzha: ["Alleppey"],
  tiruchirappalli: ["Trichy", "Tiruchi"], thanjavur: ["Tanjore"], thoothukudi: ["Tuticorin"], tirunelveli: ["Nellai"], puducherry: ["Pondicherry", "Pondy"],
  villupuram: ["Viluppuram"], mangaluru: ["Mangalore"], hubballi: ["Hubli", "Dharwad"], belagavi: ["Belgaum"], shivamogga: ["Shimoga"], ballari: ["Bellary"],
  kalaburagi: ["Gulbarga"], vijayapura: ["Bijapur"], tumakuru: ["Tumkur"], mysuru: ["Mysore"], kadapa: ["Cuddapah"], rajahmundry: ["Rajamahendravaram"],
  chhatrapatisambhajinagar: ["Aurangabad"], ahilyanagar: ["Ahmednagar"], goa: ["Madgaon"], brahmapur: ["Berhampur"], kendujhar: ["Keonjhar"],
  bathinda: ["Bhatinda"], firozpur: ["Ferozepur"], sriganganagar: ["Ganganagar"], raebareli: ["Rae Bareli"], daltonganj: ["Medininagar"], bardhaman: ["Burdwan"],
  malda: ["English Bazar"], portblair: ["Sri Vijaya Puram", "Andaman"], katra: ["Vaishno Devi"], leh: ["Ladakh"],
};

/** Every main city, A to Z. Delhi's areas come up when searched for: they make the cab fare to the station more exact. */
export const starts = (catalog: Catalog): Start[] => [
  ...catalog.zones.map((z) => ({
    value: z.key,
    label: z.key === DELHI ? "Delhi" : z.label,
    also: ALSO[z.key] ?? [],
    hidden: z.key !== DELHI && !NEXT_TO_DELHI.includes(z.key),
  })),
  ...catalog.cities.map((c) => ({ value: CITY_PREFIX + c.key, label: c.label, also: CITY_ALSO[c.key] ?? [] })),
].sort((a, b) => a.label.localeCompare(b.label));

/** More than this and it's quicker to type another letter than to scroll. */
const MOST = 40;

export type Found = { label: string; note: string } & ({ value: string; town?: undefined } | { value: string; town: Town });

/** Main cities and every other town together, the best fit first. */
export function findStarts(catalog: Catalog, towns: Town[], typed: string): Found[] {
  const cities = starts(catalog).flatMap((s) => {
    const m = match({ name: s.label, also: s.also }, typed);
    return m ? [{ rank: m.rank, big: 0, found: { value: s.value, label: s.label, note: m.also } as Found }] : [];
  });
  const others = towns.flatMap((t) => {
    const m = match(t, typed);
    return m ? [{ rank: m.rank, big: 1, found: { value: townValue(t), label: t.name, note: [m.also, t.state].filter(Boolean).join(", "), town: t } as Found }] : [];
  });
  const all = [...cities, ...others];
  // What only sounds like it is for when nothing is spelled like it.
  const spelled = all.filter((x) => x.rank < 3);
  return (spelled.length ? spelled : all)
    .sort((a, b) => Math.min(a.rank, 1) - Math.min(b.rank, 1) || a.big - b.big || a.rank - b.rank || a.found.label.localeCompare(b.found.label))
    .slice(0, MOST).map((x) => x.found);
}

export const townValue = (t: Town) => `town:${t.lat},${t.lng}`;
