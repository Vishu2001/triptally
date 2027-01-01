import { signedIn, updateAccount } from "./account";
import { accountApi } from "./accountApi";
import { keep } from "./keep";
import type { SavedTrip } from "./types";

// The trips someone planned, so they're still there the next time. The latest comes first, and each place has one: a change
// to a trip takes its place. They're in this browser, and for whoever is signed in, in their account as well.

/** saved: it's in the account. */
type MyTrip = SavedTrip & { saved?: boolean };

const trips = keep<MyTrip[]>("localStorage", "triptally-trips");
const all = () => trips.get() ?? [];
const put = (list: MyTrip[]) => trips.set(list.sort((a, b) => b.at - a.at));

export const useMyTrips = () => trips.use() ?? [];

/** The last one they planned themselves. */
export const lastOwnTrip = () => all().find((t) => !t.shared);

/** The API takes no longer address. Only a plan with dozens of changes has one. */
const LONGEST = 4000;
/** Every change to a plan saves it again: the account gets the last one. */
const PAUSE = 4000;
let soon = 0;
/** Taken off the list since the page opened: an answer that was on its way may still have them. */
const gone = new Set<string>();

export function saveTrip(trip: SavedTrip) {
  const before = all().find((t) => t.place === trip.place);
  const shared = trip.shared || (before?.shared === true && before.link === trip.link); // a friend's trip that's opened again
  put([...all().filter((t) => t.place !== trip.place), { ...trip, shared }]);
  gone.delete(trip.place);
  if (!signedIn()) return;
  clearTimeout(soon);
  soon = window.setTimeout(() => syncTrips().catch(() => {}), PAUSE); // if it fails, the next visit tries again
}

export function removeTrip(place: string) {
  trips.set(all().filter((t) => t.place !== place));
  gone.add(place);
  if (signedIn()) accountApi.removeTrip(place).catch(() => {});
}

/** Signed in: puts what was planned here into the account, and brings what was planned on their other devices. */
export async function syncTrips() {
  if (!signedIn()) return;
  const mine = all().filter((t) => !t.saved && t.link.length <= LONGEST);
  const { trips: account, ...who } = mine.length ? await accountApi.saveTrips(mine) : await accountApi.me();
  updateAccount(who);
  const sent = new Set(mine.map((t) => t.at)), since = all().filter((t) => !t.saved && !sent.has(t.at)), newer = new Set(since.map((t) => t.place));
  put([...account.filter((t) => !newer.has(t.place) && !gone.has(t.place)).map((t) => ({ ...t, saved: true })), ...since]);
}

/** Signed out: they're in the account, and no longer here. */
export const forgetSavedTrips = () => trips.set(all().filter((t) => !t.saved));
