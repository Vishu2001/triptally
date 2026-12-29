import type { Start } from "./api";
import { keep } from "./keep";
import { startToUrl } from "./start";
import type { PollTrip } from "./types";

// The places picked for a vote while it's being put together: kept for this visit, so they're still there after a look at
// a plan. While there are none at all (null), nobody is putting one together.

/** The least and the most places in one vote. */
export const LEAST_PLACES = 2, MOST_PLACES = 5;

/** planned: it comes from a plan, and goes into the vote just like that, whatever trip there a list shows. */
export type PickedTrip = PollTrip & { name: string; planned?: boolean };
type Picks = { start: Start | null; trips: PickedTrip[] };

const picks = keep<Picks>("sessionStorage", "triptally-picks");
const same = (a: Start | null, b: Start) => a !== null && JSON.stringify(startToUrl(a)) === JSON.stringify(startToUrl(b));

/** The trips picked from this start; null when no vote is being put together. */
export function usePicks(start: Start | null) {
  const now = picks.use();
  return now && (start && same(now.start, start) ? now.trips : []);
}

export const startPicking = (start: Start | null = null, trips: PickedTrip[] = []) => picks.set({ start, trips });
export const stopPicking = () => picks.set(null);

/** Adds a place or takes it out. All trips of a vote start at the same place, so one from elsewhere begins a new list. */
export function togglePick(start: Start, trip: PickedTrip) {
  const now = picks.get(), trips = now && same(now.start, start) ? now.trips : [];
  const rest = trips.filter((t) => t.destination !== trip.destination);
  picks.set({ start, trips: rest.length < trips.length ? rest : [...trips, trip].slice(0, MOST_PLACES) });
}
