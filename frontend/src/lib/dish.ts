// A local dish and the places to try it. The dishes of a place are in its file (see about.ts).

import type { PlacePhoto } from "./photo";

export type Eatery = { name: string; area: string };

export type Dish = {
  name: string;
  kind: "Veg" | "Egg" | "Non-veg";
  about: string;
  /** What to expect to pay, e.g. "₹35–50 each". */
  price?: string;
  photos?: PlacePhoto[];
  eateries: Eatery[];
};

/** Opens the place on Google Maps. */
export const mapUrl = (eatery: Eatery, destination: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${eatery.name}, ${eatery.area}, ${destination}`)}`;
