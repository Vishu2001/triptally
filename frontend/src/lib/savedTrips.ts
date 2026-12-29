import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { cache } from "react";

import { NOTHING, type About } from "./about";
import type { BudgetTrips, CityCosts, TripCost } from "./types";

// The copies saved with the site (scripts/trip-costs.mjs, budget-trips.mjs), read while it's built. null: there are none.

const read = async <T>(file: string): Promise<T | null> => {
  try {
    return JSON.parse(await readFile(`public/${file}.json`, "utf8"));
  } catch {
    return null;
  }
};

export const savedTripCost = cache((place: string) => read<TripCost>(`trip-costs/${place}`));
export const savedCityCosts = cache((city: string) => read<CityCosts>(`trip-costs/from-${city}`));
export const savedAbout = async (place: string) => (await read<About>(`about/${place}`)) ?? NOTHING;
export const savedBudgetTrips = cache((city: string) => read<BudgetTrips>(`budgets/${city}`));

/** The picture WhatsApp and others show with a link to the page: the place's photo, with its name on a road sign. A place that has none yet shows the photo. */
export function previewOf(page: string, alt: string) {
  const sign = `/previews/${page}.jpg`;
  return { images: [existsSync("public" + sign) ? { url: sign, width: 1200, height: 630, alt } : { url: `/scenes/${page}.jpg`, alt }] };
}
