"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import { accountApi } from "@/lib/accountApi";
import { track } from "@/lib/analytics";
import type { Start } from "@/lib/api";
import { either } from "@/lib/format";
import { LEAST_PLACES, MOST_PLACES, startPicking, stopPicking, togglePick, usePicks, type PickedTrip } from "@/lib/picks";
import { pollLink, remember } from "@/lib/polls";
import type { Group } from "@/lib/types";
import Icon from "./Icon";
import Tally from "./Tally";

/** On a photo while places are being picked: an empty ring, or a tick. */
export const PickMark = ({ picked }: { picked: boolean }) => (
  <span className="pick-mark" data-picked={picked}>{picked && <Icon name="check" className="size-4" strokeWidth="3" />}</span>
);

// Under a list of places, and in reach of a thumb while it's on screen: a button that lets friends choose, then the places
// picked for them so far.
export default function VoteBar({ start, group, shown, focus }: {
  start: Start;
  group: Group;
  /** The trips in the list, as it shows them now. With another budget or more days they change, and the picked ones with them. */
  shown: PickedTrip[];
  /** Which part of each place's photo to show. */
  focus: Record<string, string>;
}) {
  const picks = usePicks(start);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    const back = () => setBusy(false); // from the poll it made
    window.addEventListener("pageshow", back);
    return () => window.removeEventListener("pageshow", back);
  }, []);
  if (group.people < 2) return null;

  if (!picks) {
    return (
      <div className="vote-bar">
        <button type="button" onClick={() => startPicking(start)} className="btn"><Tally count={4} pace={0} className="-ml-0.5 h-4 -translate-y-px" />Let friends vote</button>
      </div>
    );
  }

  const trips = picks.map((pick) => (pick.planned ? undefined : shown.find((t) => t.destination === pick.destination)) ?? pick);
  const enough = trips.length >= LEAST_PLACES;
  async function make() {
    setBusy(true);
    setError("");
    try {
      const poll = await accountApi.newPoll(start, group, trips.map(({ destination, days, tier, mode, startDate, oneStop }) => ({ destination, days, tier, mode, startDate, oneStop })));
      remember(poll, { asked: true });
      track("new_vote", { places: trips.length });
      window.location.assign(pollLink(poll.id));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
      setBusy(false);
    }
  }

  return (
    <div className="vote-bar" data-open="true">
      {error && <p role="alert" className="paper slip font-medium">{error}</p>}
      <div className="paper vote-bar-card">
        <button type="button" aria-label="Stop picking places" onClick={() => { setError(""); stopPicking(); }} className="grid size-11 shrink-0 place-items-center rounded-full"><Icon name="close" /></button>
        {trips.length > 0 && (
          <ul className="vote-bar-places">
            {trips.map((t) => (
              <li key={t.destination}>
                <button type="button" aria-label={`Take ${t.name} out`} title={`Take ${t.name} out`} disabled={busy} onClick={() => togglePick(start, t)}>
                  <Image src={`/scenes/${t.destination}.jpg`} alt="" fill sizes="44px" style={{ objectPosition: focus[t.destination] }} />
                </button>
              </li>
            ))}
          </ul>
        )}
        <p role="status" className={`min-w-0 flex-1 leading-tight font-medium ${enough ? "max-sm:sr-only" : ""}`}>
          {trips.length === 0 ? `Tap ${LEAST_PLACES} to ${MOST_PLACES} places` : enough ? either(trips.map((t) => t.name)) : "Now one more"}
        </p>
        {enough && <button type="button" disabled={busy} onClick={make} className="btn max-sm:ml-auto max-sm:px-5">{busy ? "Making it…" : "Make the poll"}</button>}
      </div>
    </div>
  );
}
