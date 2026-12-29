import type { Start } from "./api";
import { either, inr } from "./format";
import { keep } from "./keep";
import { planLink } from "./tripCosts";
import { CITY_PREFIX, TOWN, type Poll } from "./types";

// Polls on where to go (app/vote). Nobody signs in: each browser makes up a number for a poll, and whoever has the number
// can change that vote. So a phone has one vote, and remembers which.

/** What this browser knows about a poll. asked: it was started here. places: what it's about, to find it again. */
type Mine = { voter: string; name?: string; place?: string | null; asked?: boolean; places: string; at: number };

/** Polls are deleted after 90 days (PollStore.java). */
const KEPT = 90 * 86_400_000;
const mine = keep<Record<string, Mine>>("localStorage", "triptally-votes");

export const useMyVotes = () => mine.use() ?? {};

export function remember(poll: Poll, more: Partial<Mine>) {
  const now = Date.now(), all = Object.entries(mine.get() ?? {}).filter(([, vote]) => now - vote.at < KEPT);
  const before = Object.fromEntries(all)[poll.id] ?? { voter: crypto.randomUUID(), places: either(poll.trips.map((t) => t.name)), at: now };
  const after = { ...before, ...more };
  mine.set({ ...Object.fromEntries(all), [poll.id]: after });
  return after;
}

export const pollLink = (id: string) => `/vote?p=${id}`;

/** Where its trips start. */
const startOf = ({ zone, city, town, lat, lng }: Poll): Start =>
  town !== null && lat !== null && lng !== null ? { zone: TOWN, town: { name: town, state: "", lat, lng, also: [] } } : { zone: city ? CITY_PREFIX + city : zone ?? "central" };

/** The plan behind one of its trips, with the same price. */
export const tripLink = (poll: Poll, { destination, ...trip }: Poll["trips"][number]) =>
  planLink(destination, startOf(poll), { ...trip, people: poll.people, children: poll.children, toddlers: poll.toddlers, infants: poll.infants });

/** Children go where the others go. */
export const voters = (poll: Poll) => poll.people - poll.children - poll.toddlers - poll.infants;

/** Who's ahead: every place with the most votes, or none before the first vote. over: everyone who's going has voted, and one place won. */
export function standing(poll: Poll) {
  const counts = poll.trips.map((t) => poll.votes.filter((v) => v.place === t.destination).length), most = Math.max(...counts);
  const ahead = most === 0 ? [] : poll.trips.filter((_, i) => counts[i] === most);
  return { most, ahead, over: ahead.length === 1 && poll.votes.length >= voters(poll) };
}

/** What a friend reads in a chat, above the link. */
export const invitation = ({ trips }: Poll) =>
  `Where should we go?\n${either(trips.map((t) => (t.perPerson === null ? t.name : `${t.name} ${inr(t.perPerson)}`)))}, per person.\nTap to vote, no login needed:`;

/** What they read when it's decided, above the link to the plan. */
export const verdict = ({ name, days, perPerson }: Poll["trips"][number]) =>
  `It’s ${name}!\n${days} days${perPerson === null ? "" : `, ${inr(perPerson)} per person`}. Here’s the plan:`;

/** WhatsApp with a message in it, on a phone or on a laptop. */
export const whatsApp = (text: string, link: string) => `https://wa.me/?text=${encodeURIComponent(`${text} ${window.location.origin}${link}`)}`;
