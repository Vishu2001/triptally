"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import { useAccount } from "@/lib/account";
import { accountApi } from "@/lib/accountApi";
import { ApiError } from "@/lib/api";
import { either } from "@/lib/format";
import { forget, news, pollLink, standing, useMyVotes } from "@/lib/polls";
import type { Poll } from "@/lib/types";
import { Headcount } from "./Tally";

/** The latest ones: older polls are mostly decided. */
const SHOWN = 6;

// The polls this browser knows, and the ones in the account of whoever is signed in, each with who's ahead: on the vote page
// without a link.
export default function YourPolls({ focus }: { focus: Record<string, string> }) {
  const votes = useMyVotes(), account = useAccount()?.token;
  const [polls, setPolls] = useState<Record<string, Poll>>({});
  /** The ones in the account, the latest first. */
  const [elsewhere, setElsewhere] = useState<string[]>([]);
  const here = Object.entries(votes).sort(([, a], [, b]) => b.at - a.at).map(([id]) => id);
  const mine = [...new Set([...here, ...(account ? elsewhere : [])])].slice(0, SHOWN), ids = here.slice(0, SHOWN).join(" ");
  useEffect(() => {
    if (!account) return;
    let over = false;
    accountApi.polls().then((found) => {
      if (over) return;
      setPolls((all) => ({ ...all, ...Object.fromEntries(found.map((poll) => [poll.id, poll])) }));
      setElsewhere(found.map((poll) => poll.id));
    }, () => {}); // the ones this browser knows are still here
    return () => { over = true; };
  }, [account]);
  useEffect(() => {
    let over = false;
    for (const id of ids.split(" ").filter(Boolean)) {
      accountApi.poll(id).then((poll) => { if (!over) setPolls((all) => ({ ...all, [id]: poll })); })
        .catch((e) => { if (e instanceof ApiError && e.status === 404) forget(id); }); // without an answer it's still a link
    }
    return () => { over = true; };
  }, [ids]);
  if (mine.length === 0) return null;

  return (
    <section className="mt-9 lg:mt-10">
      <h2 className="text-[1.65rem] lg:text-3xl">Your polls</h2>
      <ul className="polls">
        {mine.map((id) => {
          const poll = polls[id], now = poll && news(poll), places = votes[id]?.places ?? either(poll.trips.map((t) => t.name));
          return (
            <li key={id}>
              <a href={pollLink(id)} className="paper poll-card">
                <b>{now?.headline ?? places}</b>
                <span className="text-muted">{!now ? "Counting the votes…" : poll.votes.length ? now.line : places}</span>
                <span className="poll-places">
                  {poll && standing(poll).places.map(({ trip, votes }) => (
                    <span key={trip.destination}>
                      <span className="poll-photo"><Image src={`/scenes/${trip.destination}.jpg`} alt={trip.name} fill sizes="130px" style={{ objectPosition: focus[trip.destination] }} /></span>
                      {votes.length > 0 && <Headcount people={votes.length} size="h-8" />}
                    </span>
                  ))}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
