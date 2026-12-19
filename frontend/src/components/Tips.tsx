"use client";

import { useEffect, useRef } from "react";

import { PLACES, type Tip } from "@/lib/places";
import type { Plan } from "@/lib/types";
import Icon from "./Icon";

type Props = { destination: Plan["destination"] };

function TipList({ tips }: { tips: Tip[] }) {
  return (
    <ul className="mt-4 grid gap-4">
      {tips.map(([icon, text]) => (
        <li key={text} className="flex items-start gap-3 text-sm leading-snug">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white text-brand"><Icon name={icon} className="size-[1.125rem]" /></span>
          <span className="min-w-0 flex-1 pt-1">{text}</span>
        </li>
      ))}
    </ul>
  );
}

function Title({ id, place }: { id: string; place: string }) {
  return (
    <h2 id={id} className="flex items-center gap-2 text-lg leading-tight tracking-tight text-brand-dark">
      <Icon name="bulb" className="size-6" /> Good to know in {place}
    </h2>
  );
}

/** Laptops: a note taped under the planner, or above the days when the screen is too short to show both. */
export function TipsNote({ destination, spot }: Props & { spot: "planner" | "plan" }) {
  const id = `tips-${spot}`;
  const tips = PLACES[destination.key]?.tips;
  if (!tips) return null;
  return (
    <aside aria-labelledby={id} data-spot={spot} className="tips-paper tips-note">
      <Title id={id} place={destination.name} />
      <TipList tips={tips} />
    </aside>
  );
}

/** Phones: a button in the top bar, which opens the tips from the bottom of the screen. */
export function TipsButton({ destination }: Props) {
  const sheet = useRef<HTMLDialogElement>(null);
  const touchedAt = useRef(0);
  const tips = PLACES[destination.key]?.tips;

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const dismiss = () => sheet.current?.close();
    desktop.addEventListener("change", dismiss);
    return () => desktop.removeEventListener("change", dismiss);
  }, []);

  if (!tips) return null;
  const count = `${tips.length} tips for ${destination.name}`;
  const open = () => sheet.current?.showModal();
  const close = () => sheet.current?.close();

  return (
    <div className="relative shrink-0">
      <button type="button" aria-label={count} aria-haspopup="dialog" onClick={open} className="tips-paper relative grid size-11 place-items-center rounded-full">
        <Icon name="bulb" className="size-6 text-brand" />
        <span aria-hidden="true" className="absolute -top-1 -right-1 grid size-5 place-items-center rounded-full bg-amber text-xs font-bold text-[#2b1c00]">{tips.length}</span>
      </button>
      <button type="button" tabIndex={-1} aria-hidden="true" onClick={open} className="tips-paper tips-hint text-sm font-semibold">{count}, tap here</button>
      <dialog ref={sheet} aria-labelledby="tips-sheet" className="tips-paper tips-sheet"
        onClick={(e) => { if (e.target === e.currentTarget) close(); }}
        onTouchStart={(e) => { touchedAt.current = e.touches[0].clientY; }}
        onTouchEnd={(e) => { if (sheet.current?.scrollTop === 0 && e.changedTouches[0].clientY - touchedAt.current > 60) close(); }}>
        <div className="px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <span aria-hidden="true" className="mx-auto mb-5 block h-1 w-10 rounded-full bg-brand/40" />
          <Title id="tips-sheet" place={destination.name} />
          <TipList tips={tips} />
          <button type="button" onClick={close} className="mt-7 min-h-12 w-full rounded-full bg-brand font-semibold text-white transition hover:bg-brand-dark">Got it</button>
        </div>
      </dialog>
    </div>
  );
}
