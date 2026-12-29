// What there is to say about a place besides its prices: tips, photos of its stops and what to eat. Each place has a file in
// public/about: with all of them in it, a page would be too heavy. The place's own page reads it while the site is built, and
// the planner fetches it for the place that's picked.
//
// The dishes and eateries are our own picks: nobody paid to be here. Each eatery was open on Google Maps when it was added, in
// December 2026 (Leh's cafés were shut for the winter). A price is only given where we found one published: it's a guide, not a
// menu. The photos are from Wikimedia Commons; those in food/ are shared by every place that has the dish.

import type { Dish } from "./dish";
import type { PlacePhoto } from "./photo";
import type { Tip } from "./places";

export type About = {
  tips: Tip[];
  /** By the name the plan gives the stop. */
  photos: Record<string, PlacePhoto[]>;
  dishes: Dish[];
};

export const NOTHING: About = { tips: [], photos: {}, dishes: [] };

const asked = new Map<string, Promise<About>>();
/** What's been fetched already. */
export const here = new Map<string, About>();

/** Never fails. Without the file a plan just has less to it, and the next one asks again. */
export function aboutOf(place: string): Promise<About> {
  const before = asked.get(place);
  if (before) return before;
  const answer = fetch(`/about/${place}.json`).then(async (response) => {
    if (!response.ok) throw new Error(`${response.status}`);
    const about: About = await response.json();
    here.set(place, about);
    return about;
  }).catch(() => {
    asked.delete(place);
    return NOTHING;
  });
  asked.set(place, answer);
  return answer;
}
