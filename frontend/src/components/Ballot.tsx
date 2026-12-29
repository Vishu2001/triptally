"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";

import { either, inr } from "@/lib/format";
import { BY } from "@/lib/modes";
import { perWho } from "@/lib/party";
import { tripLink } from "@/lib/polls";
import { halves } from "@/lib/tripCosts";
import type { Poll } from "@/lib/types";
import Icon from "./Icon";
import { Headcount } from "./Tally";

/** As the API takes it: letters of any script, without what a link or a smiley is made of. */
const tidy = (name: string) => name.normalize("NFC").replace(/[^\p{L}\p{M}\p{N}\u200C\u200D '’-]/gu, " ").replace(/\s+/g, " ").replace(/^[^\p{L}\p{M}\p{N}]+/u, "").trim().slice(0, 24);

/** Enough names to know who's who. */
const NAMES = 12;

/** Letters. More than this beside the button would be a narrow column of names. */
const LONG = 32;

/** Who voted for it, "You" first. */
function names(votes: string[], mine: string | null) {
  const me = mine === null ? -1 : votes.lastIndexOf(mine), others = votes.filter((_, i) => i !== me), all = mine === null ? others : ["You", ...others];
  return either(all.length > NAMES ? [...all.slice(0, NAMES), `${all.length - NAMES} more`] : all, "and");
}

// The places of a poll, as prints. Every friend's vote is a stroke of the pen under the one they'd like, and the fifth goes
// across, like the tally in the logo.
export default function Ballot({ poll, picked, open, name, asks, focus, onVote }: {
  poll: Poll;
  /** The place this browser voted for. */
  picked: string | null;
  /** The votes are shown: they've voted, or asked to see them. */
  open: boolean;
  /** What they typed the last time, or "". */
  name: string;
  /** Voting asks for a name first. The example on the start page doesn't. */
  asks: boolean;
  /** Which part of each place's photo to show. */
  focus: Record<string, string>;
  /** place: null takes the vote back. Throws what went wrong. */
  onVote: (place: string | null, name: string) => Promise<void>;
}) {
  /** The place they tapped, while we ask who they are. */
  const [naming, setNaming] = useState<string | null>(null);
  const [typed, setTyped] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<{ at: string; text: string } | null>(null);
  const list = useRef<HTMLUListElement>(null);

  /** at: the place whose button was tapped, where what happens shows. */
  async function send(at: string, place: string | null, who: string) {
    setBusy(at);
    setError(null);
    try {
      await onVote(place, who);
      flushSync(() => { setNaming(null); setTyped(null); setBusy(null); });
      // The field they typed in is gone: the keyboard goes on from the button that took its place.
      list.current?.querySelector<HTMLElement>(`[data-place="${at}"] .ballot-button`)?.focus({ preventScroll: true });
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
  function submit(place: string) {
    const who = tidy(typed ?? name);
    if (busy) return;
    if (!who) return setError({ at: place, text: "Type your first name, like Aman." });
    void send(place, place, who);
  }

  const trips = poll.trips.map((t) => {
    const its = poll.votes.filter((v) => v.place === t.destination).map((v) => v.name), mine = picked === t.destination;
    return { t, mine, its: its.length, who: names(its, mine ? name : null) };
  });
  return (
    <ul ref={list} className="ballot" data-count={trips.length} data-long={open && trips.some((t) => t.who.length > LONG)}>
      {trips.map(({ t, mine, its, who }) => {
        const asking = naming === t.destination && !mine, wrong = error?.at === t.destination && error.text, what = `what-${t.destination}`;
        return (
          <li key={t.destination} data-place={t.destination} data-picked={mine} className="paper ballot-print">
            <a href={tripLink(poll, t)} className="ballot-trip">
              <span className="print-image"><Image src={`/scenes/${t.destination}.jpg`} alt="" fill sizes="(min-width: 48rem) 420px, 130px" style={{ objectPosition: focus[t.destination] }} /></span>
              <span className="ballot-name">{t.name}</span>
              <span className="ballot-price">{t.perPerson === null ? "Not possible any more" : <><b>{inr(t.perPerson)}</b> {perWho(poll)}</>}</span>
              {t.perPerson !== null && <span className="ballot-way">{t.days} days, {halves(t.hoursOneWay)} h {BY[t.mode]}</span>}
              <span className="ballot-plan">See the plan</span>
            </a>
            <div className="ballot-vote">
              <div className="ballot-row" data-open={open}>
                {open && (
                  <div className="ballot-tally" data-votes={its}>
                    {its > 0 && <Headcount people={its} size="h-9 lg:h-11" />}
                    <p data-clarity-mask="true">{its === 0 ? <span className="text-muted">No votes yet</span> : <><span className="sr-only">{its === 1 ? "1 vote: " : `${its} votes: `}</span>{who}</>}</p>
                  </div>
                )}
                {asking ? (
                  <form className="ballot-form" onSubmit={(e) => { e.preventDefault(); submit(t.destination); }}>
                    <input autoFocus aria-label="Your first name" placeholder="First name" value={typed ?? name} onChange={(e) => setTyped(e.target.value)} maxLength={24}
                      autoComplete="given-name" autoCapitalize="words" enterKeyHint="send" aria-describedby={wrong ? what : undefined} aria-invalid={wrong ? true : undefined} data-clarity-mask="true" className="entry" />
                    <button type="submit" disabled={busy !== null} className="btn">Vote</button>
                  </form>
                ) : (
                  <button type="button" aria-pressed={mine} aria-label={mine ? `Your pick: ${t.name}. Tap to take it back` : open ? `Pick this: ${t.name}` : undefined}
                    disabled={busy !== null || (t.perPerson === null && !mine)} onClick={() => tap(t.destination)}
                    className={`btn ballot-button ${mine ? "ballot-mine" : picked ? "btn-quiet" : ""}`}>
                    {mine ? <><Icon name="check" className="size-4.5" strokeWidth="2.5" />Your pick</> : open ? "Pick this" : `Pick ${t.name}`}
                  </button>
                )}
                {wrong && <p id={what} role="alert" className="ballot-error">{wrong}</p>}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
