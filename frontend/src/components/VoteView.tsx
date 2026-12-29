"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

import { track } from "@/lib/analytics";
import { api, ApiError } from "@/lib/api";
import { either, inr } from "@/lib/format";
import { perWho } from "@/lib/party";
import { startPicking, stopPicking } from "@/lib/picks";
import { invitation, pollLink, remember, standing, tripLink, useMyVotes, verdict, voters, whatsApp } from "@/lib/polls";
import type { Poll } from "@/lib/types";
import Analytics from "./Analytics";
import Ballot from "./Ballot";
import DestinationPhoto, { Scene } from "./DestinationPhoto";
import Logo from "./Logo";
import { SharePageButton, useShare } from "./ShareButton";
import { Counting } from "./Tally";
import TripTitle from "./TripTitle";

/** Seconds until an open page looks for new votes: soon at first, then less often while nothing happens. */
const SOON = 7, LATE = 60;

/** "with 3 of 4 votes" */
const score = (its: number, all: number) => `with ${its < all ? `${its} of ${all} votes` : all > 2 ? `all ${all} votes` : all === 2 ? "both votes" : "1 vote"}`;

// "Where should we go?" (app/vote). With a poll's link it's that poll: its places, and who'd like which. Without one it says
// how it works. A caravan stands at the top until everyone has voted; then the place that won takes over, photo and name.
export default function VoteView({ example, focus }: {
  /** A poll to try, on the page without a link. null: the site was built without prices. */
  example: Poll | null;
  /** Which part of each place's photo to show. */
  focus: Record<string, string>;
}) {
  const [poll, setPoll] = useState<Poll | null>(null);
  /** What the link led to; null until it's known. */
  const [found, setFound] = useState<"start" | "poll" | "gone" | "failed" | null>(null);
  /** They'd rather see the votes first. */
  const [peek, setPeek] = useState(false);
  /** The place whose photo is up. */
  const [look, setLook] = useState<string | null>(null);
  /** Goes up with every vote from here: an answer that was asked for before it is out of date. */
  const voted = useRef(0);

  const id = poll?.id;
  const open = useCallback(async () => {
    const wanted = new URLSearchParams(window.location.search).get("p");
    if (!wanted) return setFound("start");
    try {
      setPoll(await api.poll(wanted));
      setFound("poll");
    } catch (e) {
      setFound(e instanceof ApiError && e.status === 404 ? "gone" : "failed");
    }
  }, []);
  useEffect(() => {
    const soon = setTimeout(open);
    return () => clearTimeout(soon);
  }, [open]);
  // Until then the start page stays out of sight for whoever came with a link (app/layout.tsx).
  useLayoutEffect(() => {
    if (found) delete document.documentElement.dataset.link;
  }, [found]);

  const votes = useMyVotes(), mine = id ? votes[id] : undefined;
  const name = mine?.name ?? Object.values(votes).filter((v) => v.name).sort((a, b) => b.at - a.at)[0]?.name ?? "";
  const picked = (mine?.place && poll?.votes.some((v) => v.place === mine.place && v.name === mine.name) && mine.place) || null;
  const shown = picked !== null || peek;
  const { ahead, most, over } = poll ? standing(poll) : { ahead: [], most: 0, over: false };

  const won = shown && over ? ahead[0] : null, revealed = won !== null && look === won.destination;

  // A poll is between friends: not for a list of search results.
  const places = poll && either(poll.trips.map((t) => t.name));
  useEffect(() => {
    if (!places) return;
    const title = document.title;
    document.title = `${places}? Vote on where to go`;
    const tag = Object.assign(document.createElement("meta"), { name: "robots", content: "noindex" });
    document.head.append(tag);
    return () => {
      document.title = title;
      tag.remove();
    };
  }, [places]);

  // The places picked on another page have become this poll.
  const asked = mine?.asked ?? false;
  useEffect(() => { if (asked) stopPicking(); }, [asked]);

  // New votes come in while the page is open.
  useEffect(() => {
    if (!id) return;
    let wait = SOON, before = "", timer = 0, over = false;
    const look = async () => {
      if (document.visibilityState === "visible") {
        const then = voted.current;
        try {
          const now = await api.poll(id), votes = JSON.stringify(now.votes);
          if (over) return;
          if (then === voted.current) setPoll(now);
          if (votes !== before) wait = SOON;
          before = votes;
        } catch (e) {
          if (over) return;
          if (e instanceof ApiError && e.status === 404) return setFound("gone"); // it was ninety days old
        }
      }
      timer = window.setTimeout(look, wait * 1000);
      wait = Math.min(wait * 1.2, LATE);
    };
    const back = () => {
      if (document.visibilityState !== "visible") return;
      clearTimeout(timer);
      wait = SOON;
      void look();
    };
    timer = window.setTimeout(look, wait * 1000);
    document.addEventListener("visibilitychange", back);
    return () => {
      over = true;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", back);
    };
  }, [id]);

  async function vote(place: string | null, who: string) {
    if (!poll) return;
    const { voter } = remember(poll, {}); // the number is kept before it's used, so trying again is the same vote
    voted.current++;
    const now = await api.vote(poll.id, voter, who, place);
    voted.current++;
    remember(poll, { name: who, place });
    setPoll(now);
    // This vote decided it: the place that won shows at the top of the page.
    if (place && standing(now).over) {
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: calm ? "instant" : "smooth" }));
    }
    track("vote", { place: poll.trips.find((t) => t.destination === place)?.name ?? "none" });
  }

  const given = poll?.votes.length ?? 0, going = poll ? voters(poll) : 0, all = poll !== null && given >= going, level = either(ahead.map((t) => t.name), "and");
  const count = !poll ? "" : given === 0 ? "No votes yet. Tap the place you’d like."
    : !shown ? `${given === 1 ? "1 friend has" : `${given} friends have`} voted. Pick yours, then see theirs.`
    : won ? `${won.name} wins ${score(most, given)}.`
    : ahead.length > 1 ? `${level} have ${most} ${most === 1 ? "vote" : "votes"} each. ${all ? "You can still change your pick." : `${given} of ${going} have voted.`}`
    : `${level} is ahead. ${given} of ${going} have voted.`;
  const line = poll ? `${poll.people === 1 ? "A trip" : `For ${poll.people} friends`}, from ${poll.from}` : "Let your friends vote.";
  /** Nobody else has voted: it hasn't been sent yet. */
  const fresh = asked && poll !== null && poll.votes.every((v) => v.name === mine?.name);

  return (
    <div className="trip-page place-page vote-page relative isolate flex-1">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10">
        <div className="vote-question"><Scene place="caravan" strip shown={!revealed} /></div>
        {won && <DestinationPhoto destination={won.destination} strip first={null} onShown={setLook} />}
      </div>
      <header className="mx-auto flex h-(--top) max-w-[1480px] items-center justify-between px-3 pt-[env(safe-area-inset-top)] sm:px-5 lg:px-10">
        <div className="max-lg:origin-left max-lg:scale-90"><Logo /></div>
        <div className="flex gap-2">
          <SharePageButton title="Where should we go?" text={poll ? invitation(poll) : "Pick a few places, and let your friends vote."} />
          <Link href="/" prefetch={false} className="bar-button bar-pill">Plan a trip</Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[1480px] px-3 pb-10 sm:px-5 lg:px-10">
        {revealed ? <TripTitle look={won.destination} strip bare={false} name={won.name} /> : (
          <header className="trip-title" data-wide="dark" data-wide-at="tl" data-tall="dark" data-tall-at="tl">
            <h1 className="trip-headline"><span>{shown && all && ahead.length > 1 ? "It’s a tie" : "Where should we go?"}</span></h1>
            <p className="trip-line">{line}</p>
          </header>
        )}
        <div className="opening">
          <Counting pace={160} rest={700} className="h-12 text-ink" />
          <p role="status"><span className="in-time">Opening the poll…</span><span className="late">Still opening the poll…</span></p>
          {/* A plain link to the same address, so it works even when none of our code has arrived. */}
          <a href="" className="btn late">Try again</a>
        </div>

        {found === "poll" && poll ? (
          <>
            {fresh && (
              <div className="paper slip vote-send">
                <p><b>Your poll is ready.</b> Now send it to your friends.</p>
                <Send title="Where should we go?" text={invitation(poll)} link={pollLink(poll.id)} />
              </div>
            )}
            {won && (
              <div className="paper slip vote-send">
                <p><b>Wins {score(most, given)}.</b> {won.days} days from {poll.from}{won.perPerson !== null && <>, for {inr(won.perPerson)} {perWho(poll)}</>}.</p>
                <div className="vote-buttons">
                  <a href={tripLink(poll, won)} className="btn">Open the plan</a>
                  <WhatsApp text={verdict(won)} link={tripLink(poll, won)} className="btn-quiet">Tell everyone</WhatsApp>
                </div>
              </div>
            )}
            <div className={won ? "sr-only" : "vote-count"}>
              <p role="status">{count}</p>
              {!shown && given > 0 && <button type="button" onClick={() => setPeek(true)}>Show me now</button>}
            </div>
            <Ballot poll={poll} picked={picked} open={shown} name={name} asks focus={focus} onVote={vote} />
            {shown && !fresh && !won && (
              <div className="vote-more">
                <p>{all ? "Ask them to have another look." : "Someone hasn’t voted? Send them the link."}</p>
                <Send title="Where should we go?" text={invitation(poll)} link={pollLink(poll.id)} />
              </div>
            )}
          </>
        ) : (found === "gone" || found === "failed") ? (
          <div role="alert" className="paper slip mt-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
            <p className="min-w-0 flex-1 basis-60 text-lg leading-snug font-medium">
              {found === "gone" ? "This poll is over, or a part of its link is missing." : "Couldn’t open the poll. Check your internet and try again."}
            </p>
            {found === "gone" ? <Start>Start a new poll</Start> : <a href="" className="btn">Try again</a>}
          </div>
        ) : <Beginning example={example} focus={focus} votes={votes} />}
      </main>
      <footer className="mx-auto flex w-full max-w-[1480px] flex-wrap justify-between gap-x-8 gap-y-2 px-5 py-8 text-sm text-muted lg:px-10">
        <nav aria-label="More pages" className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/budget-trips" prefetch={false} className="underline underline-offset-2 hover:text-ink">Trips by budget</Link>
          <Link href="/trips" prefetch={false} className="underline underline-offset-2 hover:text-ink">Trips from your city</Link>
          <Link href="/long-weekends-2027" prefetch={false} className="underline underline-offset-2 hover:text-ink">Long weekends 2027</Link>
          <Link href="/privacy" prefetch={false} className="underline underline-offset-2 hover:text-ink">Privacy</Link>
        </nav>
        <span>Prices are planning estimates, not live fares.</span>
      </footer>
      <Analytics />
    </div>
  );
}

/** To the list with every place by budget, ready to pick from. */
const Start = ({ children }: { children: React.ReactNode }) => (
  <Link href="/budget-trips" onClick={() => startPicking()} className="btn">{children}</Link>
);

/** link: without the site's address. */
const WhatsApp = ({ text, link, className = "", children }: { text: string; link: string; className?: string; children: React.ReactNode }) => (
  <a href={whatsApp(text, link)} target="_blank" rel="noopener noreferrer" onClick={() => track("share", { method: "WhatsApp", place: "vote" })} className={`btn ${className}`}>{children}</a>
);

/** The way to a chat with friends: most of them are on WhatsApp. */
function Send({ title, text, link }: { title: string; text: string; link: string }) {
  const { copied, copy } = useShare({ title, text, link: () => window.location.origin + link, what: "vote" });
  return (
    <div className="vote-buttons">
      <WhatsApp text={text} link={link}>Send on WhatsApp</WhatsApp>
      <button type="button" onClick={copy} className="btn btn-quiet">{copied ? "Link copied" : "Copy link"}</button>
      <p aria-live="polite" className="sr-only">{copied ? "Link copied" : ""}</p>
    </div>
  );
}

/** Without a link: how it works, with a poll to try, and the polls this browser knows. */
function Beginning({ example, focus, votes }: { example: Poll | null; focus: Record<string, string>; votes: ReturnType<typeof useMyVotes> }) {
  const [trial, setTrial] = useState(example);
  const [picked, setPicked] = useState<string | null>(null);
  const recent = Object.entries(votes).sort(([, a], [, b]) => b.at - a.at).slice(0, 5);
  return (
    <div className="start-here">
      <div className="paper slip vote-send">
        <p>Pick 2 to 5 places and send your friends one link. Everyone taps the one they’d like. No login.</p>
        <Start>Pick the places</Start>
      </div>
      {recent.length > 0 && (
        <section className="mt-10">
          <h2 className="text-[1.65rem] lg:text-3xl">Your polls</h2>
          <ul className="mt-3 divide-y divide-line border-y border-line">
            {recent.map(([id, vote]) => <li key={id}><a href={pollLink(id)} className="flex min-h-12 items-center font-medium text-hero-accent hover:underline">{vote.places}</a></li>)}
          </ul>
        </section>
      )}
      {trial && example && (
        <section className="mt-10 lg:mt-12">
          <h2 className="text-[1.65rem] lg:text-3xl">What your friends see</h2>
          <p className="mt-1.5 text-muted">Go on, tap one.</p>
          <Ballot poll={trial} picked={picked} open={picked !== null} name="You" asks={false} focus={focus} onVote={async (place) => {
            setPicked(place);
            setTrial({ ...example, votes: place ? [...example.votes, { name: "You", place }] : example.votes });
          }} />
        </section>
      )}
    </div>
  );
}
