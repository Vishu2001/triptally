"use client";

import Image from "next/image";
import { useRef, useState, type RefObject } from "react";

import { initialOf, useAccount } from "@/lib/account";
import { inr } from "@/lib/format";
import { BY } from "@/lib/modes";
import { syncTrips, useMyTrips } from "@/lib/myTrips";
import { deleteAccount, signOut } from "@/lib/signIn";
import type { TripPlaces } from "@/lib/tripPlaces";
import { useHydrated } from "@/lib/useHydrated";
import Icon from "./Icon";

type Box = RefObject<HTMLDialogElement | null>;

/** Also brings what they planned on another device since. */
export function openProfile(box: Box) {
  box.current?.showModal();
  syncTrips().catch(() => {});
}

/** The profile and its button, for a page's header. */
export default function Account({ places }: { places: TripPlaces }) {
  const box = useRef<HTMLDialogElement>(null);
  return (
    <>
      <ProfileButton onClick={() => openProfile(box)} />
      <Profile box={box} places={places} />
    </>
  );
}

/**
 * Whoever is signed in, as one letter. It's in the page as it was built, and app/layout.tsx knows the letter before anything
 * is drawn. So it's there from the start, and nothing moves.
 */
export function ProfileButton({ onClick, className = "" }: { onClick: () => void; className?: string }) {
  const account = useAccount(), ready = useHydrated();
  if (ready && !account) return null;
  return (
    <button type="button" aria-haspopup="dialog" aria-label="Your profile" data-ready={ready} onClick={onClick} className={`bar-button profile-button ${className}`}>
      <Initial name={account?.name} />
    </button>
  );
}

export const Initial = ({ name }: { name?: string }) => <span aria-hidden="true" data-clarity-mask="true" className="initial">{name && initialOf(name)}</span>;

/** What's theirs, and the ways out. It hangs under the button on a laptop, and comes up from the bottom on a phone. */
export function Profile({ box, places, onOpen }: {
  box: Box;
  places: TripPlaces;
  /** Shows the plan with this address right here. False, or none: the browser follows the link. */
  onOpen?: (link: string) => boolean;
}) {
  const account = useAccount(), trips = useMyTrips().filter((t) => t.place in places);
  const [sure, setSure] = useState<"ask" | "busy" | null>(null);
  const [error, setError] = useState("");
  if (!account) return null;
  const close = () => box.current?.close();

  function stay() {
    setSure(null);
    setError("");
  }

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
    // A click beside the window lands on the dialog itself.
    <dialog ref={box} aria-label="Your profile" onClose={stay} onClick={(e) => { if (e.target === e.currentTarget) close(); }} className="paper sheet profile">
      <div className="profile-card">
        <div className="profile-who" data-clarity-mask="true">
          <Initial name={account.name} />
          <h2 className="text-[1.65rem]">{account.name}</h2>
          <p className="text-muted">{account.email ?? "Signed in with Google"}</p>
          <button type="button" aria-label="Close your profile" onClick={close} className="profile-close"><Icon name="close" className="size-6" /></button>
        </div>

        <h3 className="profile-heading text-xl">Your trips</h3>
        {trips.length === 0 && <p className="profile-none">Plan one, and you&rsquo;ll find it here on all your devices.</p>}
        <ul className="profile-trips empty:hidden">
          {trips.map((t) => (
            <li key={t.place}>
              <a href={`/?${t.link}`} className="profile-trip" onClick={(e) => {
                if (e.ctrlKey || e.metaKey || e.shiftKey || !onOpen?.(t.link)) return;
                e.preventDefault();
                close();
              }}>
                <span className="profile-photo"><Image src={`/scenes/${t.place}.jpg`} alt="" fill sizes="80px" style={{ objectPosition: places[t.place].focus }} /></span>
                <b>{places[t.place].name}</b>
                <small>{t.days} days {BY[t.mode]}</small>
                <b>{inr(t.perPerson)}</b>
                <small>each</small>
              </a>
            </li>
          ))}
        </ul>

        {/* It loads the page again on purpose: on the vote page itself, a poll may be open. */}
        <h3 className="profile-polls text-xl"><a href="/vote">Your polls<Icon name="next" className="-mr-1.5 size-5 text-muted" /></a></h3>

        <div className="profile-ways">
          {sure ? (
            <>
              <p role={error ? "alert" : undefined}>{error || "This deletes your trips and your votes for good. The polls you started stay for your friends."}</p>
              <button type="button" autoFocus disabled={sure === "busy"} onClick={stay} className="btn">Keep it</button>
              <button type="button" disabled={sure === "busy"} onClick={remove} className="btn btn-quiet">Delete my account</button>
            </>
          ) : (
            <>
              <button type="button" onClick={() => { close(); signOut(); }} className="btn btn-quiet">Sign out</button>
              <button type="button" onClick={() => setSure("ask")} className="text-button">Delete my account</button>
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}
