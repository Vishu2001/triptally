import type { MetadataRoute } from "next";

import { slugOf } from "@/lib/budgetTrips";
import { PLACES } from "@/lib/places";
import { SITE } from "@/lib/site";
import { TRIP_CITIES } from "@/lib/weekendCities.mjs";

export const dynamic = "force-static";

/** /sitemap.xml: the pages search engines should know about. */
export default function sitemap(): MetadataRoute.Sitemap {
  const places = Object.keys(PLACES).map((place) => `/trips/${place}`);
  const budgets = TRIP_CITIES.map(([city]) => `/budget-trips/${slugOf(city)}`);
  return ["/", "/trips", "/long-weekends-2027", "/vote", "/budget-trips", ...budgets, ...places, "/privacy"].map((page) => ({ url: SITE + page }));
}
