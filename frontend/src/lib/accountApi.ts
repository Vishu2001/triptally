import { setAccount, signedIn } from "./account";
import { ApiError, call, group, start, type Start } from "./api";
import type { Group, Poll, PollTrip, SavedTrip } from "./types";

// The part of the API that wants to know who's asking: polls, signing in, and what's in someone's account.

/** With who it is, for whoever is signed in. When that's over (after a year, or the account is gone) they go on as anyone else. */
async function ask<T = void>(path: string, body?: unknown, method?: "POST" | "DELETE"): Promise<T> {
  const token = signedIn()?.token;
  try {
    return await call<T>(path, body, { method, token });
  } catch (e) {
    if (!token || !(e instanceof ApiError) || e.status !== 401) throw e;
    setAccount(null);
    return call<T>(path, body, { method });
  }
}

type Who = { name: string; email: string | null };
type Everything = Who & { trips: SavedTrip[] };
const pollPath = (id: string) => `/api/polls/${encodeURIComponent(id)}`;

export const accountApi = {
  /** Starts a vote among friends on two to five trips. from: never the traveller's own position. */
  newPoll: (from: Start, who: Group, trips: PollTrip[]) => ask<Poll>("/api/polls", { ...start(from), ...group(who), trips }),

  poll: (id: string) => ask<Poll>(pollPath(id)),

  /** The latest ones the account started or voted in. */
  polls: () => ask<Poll[]>("/api/polls"),

  /** voter: made up by this browser. The same one again changes its vote, and place null takes it back. Signed in, the account counts instead. */
  vote: (id: string, voter: string, name: string, place: string | null) => ask<Poll>(`${pollPath(id)}/votes`, { voter, name, place }),

  /** Back from Google (lib/signIn.ts). */
  signIn: (code: string, verifier: string, nonce: string) => call<Who & { token: string }>("/api/sign-in", { code, verifier, nonce }),

  signOut: () => ask("/api/sign-out", undefined, "POST"),

  me: () => ask<Everything>("/api/me"),

  /** Answers with these, and the ones from their other devices. */
  saveTrips: (trips: SavedTrip[]) => ask<Everything>("/api/me/trips", { trips }),

  removeTrip: (place: string) => ask(`/api/me/trips/${place}`, undefined, "DELETE"),

  deleteAccount: () => ask("/api/me", undefined, "DELETE"),
};
