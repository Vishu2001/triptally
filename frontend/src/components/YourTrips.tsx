"use client";

import Image from "next/image";
import { useState } from "react";

import { useAccount } from "@/lib/account";
import { inr } from "@/lib/format";
import { BY } from "@/lib/modes";
import { removeTrip, saveTrip, useMyTrips } from "@/lib/myTrips";
import { deleteAccount, signIn, signOut, useCanSignIn } from "@/lib/signIn";
import type { Catalog, SavedTrip } from "@/lib/types";
import { useHydrated } from "@/lib/useHydrated";
import GoogleButton, { GoogleLogo } from "./GoogleButton";
import Icon from "./Icon";
import { PHOTOS } from "./photos";

/** Two rows on a laptop. */
const FIRST = 4;

// On the start page, for whoever has been here before: the trips they planned, one tap away. Signed in, they're the same on
// every device.
export default function YourTrips({ destinations, onOpen }: {
  destinations: Catalog["destinations"];
  /** Shows the plan with this address. False: it can't yet, so the browser follows the link. */
  onOpen: (link: string) => boolean;
}) {
  const account = useAccount(), canSignIn = useCanSignIn();
  const trips = useMyTrips().flatMap((t) => { const place = destinations.find((d) => d.key === t.place); return place ? [{ ...t, name: place.name }] : []; });
  const [all, setAll] = useState(false);
  const [removed, setRemoved] = useState<(SavedTrip & { name: string }) | null>(null);
  if (trips.length === 0 && !removed && !account) return null;
  const shown = all ? trips : trips.slice(0, FIRST);

  return (
    <section id="your-trips" className="your-trips min-w-0">
      <h2 className="text-[1.65rem] lg:text-3xl">Your trips</h2>
      {trips.length === 0 && !removed && <p className="mt-1.5 text-muted">Plan one, and it stays here for the next time.</p>}
      <ul className="all-trips empty:hidden">
        {shown.map((t) => (
          <li key={t.place} className="your-trip">
            <a href={`/?${t.link}`} onClick={(e) => { if (!e.ctrlKey && !e.metaKey && !e.shiftKey && onOpen(t.link)) e.preventDefault(); }} className="paper print h-full">
              <span className="print-image"><Image src={`/scenes/${t.place}.jpg`} alt="" fill sizes="110px" style={{ objectPosition: PHOTOS[t.place].focus }} /></span>
              <span className="all-trips-name">{t.name}</span>
              <span className="all-trips-price"><b>{inr(t.perPerson)}</b> <small>each</small></span>
              <span className="all-trips-way">{t.days} days {BY[t.mode]}</span>
            </a>
            <button type="button" aria-label={`Take ${t.name} off your list`} onClick={() => { removeTrip(t.place); setRemoved(t); }} className="your-trip-remove"><Icon name="close" className="size-4" /></button>
          </li>
        ))}
      </ul>
      {removed && (
        <p role="status" className="mt-3">
          {removed.name} is off your list. <button type="button" onClick={() => { putBack(removed); setRemoved(null); }} className="text-button">Put it back</button>
        </p>
      )}
      {shown.length < trips.length && <button type="button" onClick={() => setAll(true)} className="btn btn-quiet mt-4">Show all {trips.length}</button>}
      {account ? <SignedInAs name={account.name} /> : canSignIn && (
        <div className="sign-in-line">
          <p>Want them on your other devices too?</p>
          <GoogleButton onClick={() => void signIn()} />
        </div>
      )}
    </section>
  );
}

const putBack = ({ place, link, days, mode, perPerson, shared, at }: SavedTrip) => saveTrip({ place, link, days, mode, perPerson, shared, at });

/** Who's signed in, and the ways out. */
function SignedInAs({ name }: { name: string }) {
  const [sure, setSure] = useState<"ask" | "busy" | null>(null);
  const [error, setError] = useState("");
  async function remove() {
    setSure("busy");
    try {
      await deleteAccount();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
      setSure("ask");
    }
  }
  return (
    <div className="sign-in-line">
      {sure ? (
        <>
          <p>{error || "This deletes your trips and your votes for good. The polls you started stay for your friends."}</p>
          <span className="flex gap-2">
            <button type="button" disabled={sure === "busy"} onClick={remove} className="btn">Delete my account</button>
            <button type="button" disabled={sure === "busy"} onClick={() => { setSure(null); setError(""); }} className="btn btn-quiet">Keep it</button>
          </span>
        </>
      ) : (
        <>
          <p data-clarity-mask="true">Signed in as {name}.</p>
          <span className="flex gap-5">
            <button type="button" onClick={signOut} className="text-button">Sign out</button>
            <button type="button" onClick={() => setSure("ask")} className="text-button">Delete my account</button>
          </span>
        </>
      )}
    </div>
  );
}

/**
 * In the corner of the start page: the way down to them, or for someone new, the way to sign in. That one is in the page as it
 * was built, so nothing moves when it shows: once a tap works, and it's known that there are no trips.
 */
export function YourTripsPill({ className, onJump }: { className: string; onJump: () => void }) {
  const account = useAccount(), any = useMyTrips().length > 0, canSignIn = useCanSignIn(), ready = useHydrated();
  if (account || any) {
    return (
      <button type="button" onClick={onJump} className={className}>
        {account && <span aria-hidden="true" data-clarity-mask="true" className="initial">{[...account.name][0]}</span>}Your trips
      </button>
    );
  }
  return canSignIn && <button type="button" onClick={() => void signIn()} aria-label="Sign in with Google" data-ready={ready} className={`${className} sign-in-pill`}><span className="google-chip"><GoogleLogo /></span>Sign in</button>;
}
