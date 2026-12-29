"use client";

import Image from "next/image";
import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { flushSync } from "react-dom";

import { either, inr } from "@/lib/format";
import { BY } from "@/lib/modes";
import { calm, smoothly } from "@/lib/motion";
import { perWho } from "@/lib/party";
import { standing, tripLink, voteLater } from "@/lib/polls";
import { signIn, useCanSignIn } from "@/lib/signIn";
import { halves } from "@/lib/tripCosts";
import type { Poll } from "@/lib/types";
import GoogleButton from "./GoogleButton";
import Icon from "./Icon";
import { Headcount } from "./Tally";

/** As the API takes it: letters of any script, without what a link or a smiley is made of. */
const tidy = (name: string) => name.normalize("NFC").replace(/[^\p{L}\p{M}\p{N}\u200C\u200D '’-]/gu, " ").replace(/\s+/g, " ").replace(/^[^\p{L}\p{M}\p{N}]+/u, "").trim().slice(0, 24);

/** Enough names to know who's who. */
const NAMES = 12;

/** With more votes than this for one place, the strokes get smaller for all of them. */
const MANY = 10;

/** Pixels kept free above the place they voted for: the line that says who's ahead stays in sight. */
const ABOVE = 96;

/** Who voted for it, "You" first. */
function names(votes: string[], mine: string | null) {
  const me = mine === null ? -1 : votes.lastIndexOf(mine), others = votes.filter((_, i) => i !== me), all = mine === null ? others : ["You", ...others];
  return either(all.length > NAMES ? [...all.slice(0, NAMES), `${all.length - NAMES} more`] : all, "and");
}

/** What gets another place in the list slides there, so it's clear what moved. */
function useSliding(list: RefObject<HTMLUListElement | null>) {
  const before = useRef({ width: 0, at: new Map<Element, [number, number]>() });
  useLayoutEffect(() => {
    const ul = list.current;
    if (!ul) return;
    const { width, at } = before.current, now = new Map<Element, [number, number]>(), still = calm() || width !== ul.offsetWidth;
    for (const li of ul.querySelectorAll<HTMLElement>(":scope > li")) {
      const x = li.offsetLeft, y = li.offsetTop, [oldX, oldY] = at.get(li) ?? [x, y];
      now.set(li, [x, y]);
      if (!still && (x !== oldX || y !== oldY)) li.animate([{ transform: `translate(${oldX - x}px, ${oldY - y}px)` }, { transform: "none" }], { duration: 550, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)" });
    }
    before.current = { width: ul.offsetWidth, at: now };
  });
}

// The places of a poll, as prints. Every friend's vote is a stroke of the pen under the one they'd like, and the fifth goes
// across, like the tally in the logo. The place with the most votes comes first, on yellow paper.
export default function Ballot({ poll, picked, name, asks, tapped, focus, onVote }: {
  poll: Poll;
  /** The place they voted for. */
  picked: string | null;
  /** Their account's, what they typed the last time, or "". */
  name: string;
  /** Voting asks who they are first. The example on the start page doesn't, and whoever is signed in is known. */
  asks: boolean;
  /** Back from signing in: the place they had tapped. Signed in now, it gets their vote. Otherwise it asks again. */
  tapped: string | null;
  /** Which part of each place's photo to show. */
  focus: Record<string, string>;
  /** place: null takes the vote back. Throws what went wrong. */
  onVote: (place: string | null, name: string) => Promise<void>;
}) {
  /** The place they tapped, while we ask who they are. */
  const [naming, setNaming] = useState<string | null>(null);
  /** They'd rather type a name than sign in. */
  const [typing, setTyping] = useState(false);
  const [typed, setTyped] = useState<string | null>(null);
  const canSignIn = useCanSignIn();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<{ at: string; text: string } | null>(null);
  const list = useRef<HTMLUListElement>(null);

  const { places, most, ahead } = standing(poll), fresh = most === 0;
  // Nothing moves away under someone who's typing.
  const ranked = places.map((p) => p.trip.destination).join(" ");
  const [order, setOrder] = useState(ranked);
  if (order !== ranked && naming === null) setOrder(ranked);
  useSliding(list);

  /** at: the place whose button was tapped, where what happens shows. */
  async function send(at: string, place: string | null, who: string) {
    setBusy(at);
    setError(null);
    try {
      await onVote(place, who);
      flushSync(() => { setNaming(null); setTyped(null); setBusy(null); });
      const ul = list.current, li = ul?.querySelector<HTMLElement>(`[data-place="${at}"]`);
      if (!ul || !li) return;
      // The field they typed in is gone: the keyboard goes on from the button that took its place.
      li.querySelector<HTMLElement>(".ballot-button")?.focus({ preventScroll: true });
      // On a phone it may have moved out of sight, to the top.
      const top = ul.getBoundingClientRect().top + li.offsetTop;
      if (top < 0 || top > window.innerHeight - ABOVE) window.scrollBy({ top: top - ABOVE, behavior: smoothly() });
    } catch (e) {
      setError({ at, text: e instanceof Error ? e.message : "Something went wrong. Please try again." });
      setBusy(null);
    }
  }
  function tap(place: string) {
    if (busy) return;
    if (place === picked) return void send(place, null, name);
    if (picked !== null || !asks) return void send(place, place, name || "You");
    setError(null);
    setNaming(place);
  }
  const goOn = useEffectEvent((place: string) => {
    if (!asks) return void send(place, place, name);
    setNaming(place);
    list.current?.querySelector(`[data-place="${place}"]`)?.scrollIntoView({ block: "center" });
  });
  useEffect(() => {
    if (!tapped) return;
    const soon = setTimeout(() => goOn(tapped));
    return () => clearTimeout(soon);
  }, [tapped]);
  function submit(place: string) {
    const who = tidy(typed ?? name);
    if (busy) return;
    if (!who) return setError({ at: place, text: "Type your first name, like Aman." });
    void send(place, place, who);
  }

  return (
    <ul ref={list} className="ballot" data-count={poll.trips.length} data-fresh={fresh} data-small={most > MANY}>
      {order.split(" ").flatMap((place) => places.find((p) => p.trip.destination === place) ?? []).map(({ trip: t, votes }) => {
        const place = t.destination, its = votes.length, mine = picked === place, first = !fresh && its === most;
        const asking = naming === place && !mine, wrong = error?.at === place && error.text, what = `what-${place}`;
        return (
          <li key={place} data-place={place} data-ahead={first} data-many={its > 5} className="paper ballot-print">
            <a href={tripLink(poll, t)} className="ballot-trip">
              <span className="print-image">
                <Image src={`/scenes/${place}.jpg`} alt="" fill sizes="(min-width: 48rem) 420px, 130px" style={{ objectPosition: focus[place] }} />
                {first && <span className="ballot-tag">{ahead.length > 1 ? "Tied" : "Most votes"}</span>}
              </span>
              <span className="ballot-name">{t.name}</span>
              <span className="ballot-price">{t.perPerson === null ? "Not possible any more" : <><b>{inr(t.perPerson)}</b> {perWho(poll)}</>}</span>
              <span className="ballot-more">
                {t.perPerson !== null && <span className="ballot-way">{t.days} days, {halves(t.hoursOneWay)} h {BY[t.mode]}</span>}
                <span className="ballot-plan">See the plan</span>
              </span>
            </a>
            {its > 0 && <Headcount people={its} className="ballot-tally" size="h-(--stroke)" />}
            {!fresh && (
              <p className="ballot-names" data-clarity-mask="true">
                {its === 0 ? <span className="text-muted">No votes yet</span> : <><span className="sr-only">{its === 1 ? "1 vote: " : `${its} votes: `}</span>{names(votes, mine ? name : null)}</>}
              </p>
            )}
            <div className="ballot-act" data-asking={asking}>
              {asking && canSignIn && !typing ? (
                <div className="ballot-who">
                  <GoogleButton autoFocus onClick={() => { voteLater(poll.id, place); void signIn(); }} />
                  <button type="button" onClick={() => setTyping(true)} className="text-button">or just type your name</button>
                </div>
              ) : asking ? (
                <form className="ballot-form" onSubmit={(e) => { e.preventDefault(); submit(place); }}>
                  <input autoFocus aria-label="Your first name" placeholder="First name" value={typed ?? name} onChange={(e) => setTyped(e.target.value)} maxLength={24}
                    autoComplete="given-name" autoCapitalize="words" enterKeyHint="send" aria-describedby={wrong ? what : undefined} aria-invalid={wrong ? true : undefined} data-clarity-mask="true" className="entry" />
                  <button type="submit" disabled={busy !== null} className="btn">Vote</button>
                </form>
              ) : (
                <button type="button" aria-pressed={mine} aria-label={mine ? `Your pick: ${t.name}. Tap to take it back` : fresh ? undefined : `Pick this: ${t.name}`}
                  disabled={busy !== null || (t.perPerson === null && !mine)} onClick={() => tap(place)}
                  className={`btn ballot-button ${picked && !mine ? "btn-quiet" : ""}`}>
                  {mine ? <><Icon name="check" className="-ml-0.75 size-4.5" strokeWidth="2.5" />Your pick</> : fresh ? `Pick ${t.name}` : "Pick this"}
                </button>
              )}
              {wrong && <p id={what} role="alert" className="ballot-error">{wrong}</p>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
