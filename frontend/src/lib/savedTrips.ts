import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { cache } from "react";

import type { CityCosts, TripCost } from "./types";

// The copies saved with the site (scripts/trip-costs.mjs), read while it's built. null: there are none.

const read = async <T>(name: string): Promise<T | null> => {
  try {
    return JSON.parse(await readFile(`public/trip-costs/${name}.json`, "utf8"));
  } catch {
    return null;
  }
};

export const savedTripCost = cache((place: string) => read<TripCost>(place));
export const savedCityCosts = cache((city: string) => read<CityCosts>(`from-${city}`));

/** The picture WhatsApp and others show with a link to the page: the place's photo, with its name on a road sign. A place that has none yet shows the photo. */
export function previewOf(page: string, alt: string) {
  const sign = `/previews/${page}.jpg`;
  return { images: [existsSync("public" + sign) ? { url: sign, width: 1200, height: 630, alt } : { url: `/scenes/${page}.jpg`, alt }] };
}
