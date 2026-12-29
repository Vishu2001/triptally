import { signedIn } from "./account";
import type { Start } from "./api";
import { either, inr } from "./format";
import { keep } from "./keep";
import { planLink } from "./tripCosts";
import { CITY_PREFIX, TOWN, type Poll } from "./types";

// Polls on where to go (app/vote). Whoever is signed in votes with their account. For anyone else the browser makes up a number
// for a poll, and whoever has the number can change that vote: so a phone has one vote, and remembers which.

/** What this browser knows about a poll. asked: it was started here. places: what it's about, to find it again. account: it's in their account too. */
type Mine = { voter: string; name?: string; place?: string | null; asked?: boolean; places: string; at: number; account?: boolean };

/** Polls are deleted after 90 days (PollStore.java). */
const KEPT = 90 * 86_400_000;
const mine = keep<Record<string, Mine>>("localStorage", "triptally-votes");

export const useMyVotes = () => mine.use() ?? {};

export function remember(poll: Poll, more: Partial<Mine>) {
  const now = Date.now(), all = Object.entries(mine.get() ?? {}).filter(([, vote]) => now - vote.at < KEPT);
  const before = Object.fromEntries(all)[poll.id] ?? { voter: crypto.randomUUID(), places: either(poll.trips.map((t) => t.name)), at: now };
  const after = { ...before, ...more, ...(signedIn() && { account: true }) };
  mine.set({ ...Object.fromEntries(all), [poll.id]: after });
  return after;
}

const keepOnly = (wanted: (id: string, vote: Mine) => boolean) => mine.set(Object.fromEntries(Object.entries(mine.get() ?? {}).filter(([id, vote]) => wanted(id, vote))));

/** It's over ninety days old. */
export const forget = (id: string) => keepOnly((poll) => poll !== id);

/** Signed out: their account still knows them. */
export const forgetAccountVotes = () => keepOnly((_, vote) => !vote.account);

/** The place someone tapped before they went to sign in. It gets their vote when they're back. */
const tapped = keep<{ poll: string; place: string }>("sessionStorage", "triptally-tapped");
export const voteLater = (poll: string, place: string) => tapped.set({ poll, place });
export function takeTapped(poll: string) {
  const it = tapped.get();
  tapped.set(null);
  return it?.poll === poll ? it.place : null;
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

/**
 * The places with who voted for each, most votes first. ahead: every place with the most votes, or none before the first vote.
 * over: everyone who's going has voted, and one place won.
 */
export function standing(poll: Poll) {
  const places = poll.trips.map((trip) => ({ trip, votes: poll.votes.filter((v) => v.place === trip.destination).map((v) => v.name) })).sort((a, b) => b.votes.length - a.votes.length);
  const most = places[0].votes.length, ahead = most === 0 ? [] : places.filter((p) => p.votes.length === most).map((p) => p.trip);
  return { places, most, ahead, over: ahead.length === 1 && poll.votes.length >= voters(poll) };
}

/** How a poll is going, in a headline and a line under it. */
export function news(poll: Poll) {
  const { ahead, most, over } = standing(poll), given = poll.votes.length, going = voters(poll), all = given >= going, names = either(ahead.map((t) => t.name), "and");
  const voted = all ? "Everyone has voted" : `${given} of ${going} have voted`;
  if (given === 0) return { headline: "No votes yet", line: "Tap the place you’d like" };
  if (over) return { headline: `${names} wins`, line: voted };
  if (ahead.length === 1) return { headline: `${names} is ahead`, line: voted };
  return { headline: all ? `${names} have ${most} ${most === 1 ? "vote" : "votes"} each` : `${names} are tied`, line: all ? "You can still change your pick" : voted };
}

/** What a friend reads in a chat, above the link. */
export const invitation = ({ trips }: Poll) =>
  `Where should we go?\n${either(trips.map((t) => (t.perPerson === null ? t.name : `${t.name} ${inr(t.perPerson)}`)))}, per person.\nTap to vote:`;

/** What they read when it's decided, above the link to the plan. */
export const verdict = ({ name, days, perPerson }: Poll["trips"][number]) =>
  `It’s ${name}!\n${days} days${perPerson === null ? "" : `, ${inr(perPerson)} per person`}. Here’s the plan:`;

/** Opens WhatsApp with a message in it, on a phone or on a laptop. For a button: ad blockers hide links to WhatsApp. */
export const openWhatsApp = (text: string, link: string) =>
  void window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${window.location.origin}${link}`)}`, "_blank", "noopener");
