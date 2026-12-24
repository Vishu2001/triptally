"use client";

import { useCallback, useEffect, useRef, useState } from "react";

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
    <h2 id={id} className="flex items-center gap-2 text-lg leading-tight text-brand-dark">
      <Icon name="bulb" className="size-6" /> Good to know in {place}
    </h2>
  );
}

/** Laptops: a note taped under the planner. */
export function TipsNote({ destination }: Props) {
  const tips = PLACES[destination.key]?.tips;
  if (!tips) return null;
  return (
    <aside aria-labelledby="tips-note" className="tips-paper tips-note hidden lg:block">
      <Title id="tips-note" place={destination.name} />
      <TipList tips={tips} />
    </aside>
  );
}

// How many of a place's tips have popped up this visit: they don't come twice.
const popped = new Map<string, number>();
const TICK = 200;
const FADE = 350;
const FIRST_AFTER = 1500;
const NEXT_AFTER = 12000;
/** Long enough to read without hurrying. */
const readingTime = (text: string) => 3000 + text.length * 55;

/** Not a moment for a tip: another tab, a laptop (it has the note), something open over the page, or typing. */
const away = () => document.hidden || window.matchMedia("(min-width: 1024px)").matches
  || document.querySelector("dialog[open]") !== null || (document.activeElement?.matches("input, select, textarea") ?? false);

/** Whether a tip would cover the place's name at the top of the page. */
function onTitle() {
  const name = document.querySelector(".trip-title")?.firstElementChild?.getBoundingClientRect();
  return !!name && name.bottom > 64 && name.top < 190;
}

/** Pops a place's tips up one at a time, with a pause between them and never while the page is being scrolled. quiet: not now. */
function usePopUps(key: string, tips: Tip[], quiet: boolean) {
  const [next, setNext] = useState(() => popped.get(key) ?? 0);
  const [showing, setShowing] = useState(false);

  useEffect(() => {
    if (quiet || next >= tips.length) return;
    let up = false;
    let spent = 0;
    let scrolledAt = 0;
    let fading: ReturnType<typeof setTimeout> | undefined;
    const scrolled = () => { scrolledAt = Date.now(); };
    window.addEventListener("scroll", scrolled, { passive: true });
    const timer = setInterval(() => {
      if (away() || (!up && onTitle())) return;
      spent += TICK;
      if (!up && spent >= (next === 0 ? FIRST_AFTER : NEXT_AFTER) && Date.now() - scrolledAt > 700) {
        up = true;
        spent = 0;
        popped.set(key, next + 1);
        setShowing(true);
      } else if (up && spent >= readingTime(tips[next][1])) {
        clearInterval(timer);
        setShowing(false);
        fading = setTimeout(() => setNext(next + 1), FADE);
      }
    }, TICK);
    return () => {
      clearInterval(timer);
      clearTimeout(fading);
      window.removeEventListener("scroll", scrolled);
      setShowing(false);
    };
  }, [key, tips, next, quiet]);

  const stop = useCallback(() => {
    popped.set(key, tips.length);
    setShowing(false);
    setNext(tips.length);
  }, [key, tips]);

  return { showing, next, stop };
}

/** Phones: the tips pop up one by one under a button in the top bar, which opens them all. quiet: something else needs the top of the screen. */
export function TipsButton({ destination, quiet }: Props & { quiet: boolean }) {
  const tips = PLACES[destination.key]?.tips;
  return tips ? <PhoneTips destination={destination} tips={tips} quiet={quiet} /> : null;
}

function PhoneTips({ destination, tips, quiet }: Props & { tips: Tip[]; quiet: boolean }) {
  const sheet = useRef<HTMLDialogElement>(null);
  const touchedAt = useRef(0);
  const { showing, next, stop } = usePopUps(destination.key, tips, quiet);
  const left = tips.length - next;

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const dismiss = () => sheet.current?.close();
    desktop.addEventListener("change", dismiss);
    return () => desktop.removeEventListener("change", dismiss);
  }, []);

  const open = () => {
    stop();
    sheet.current?.showModal();
  };
  const close = () => sheet.current?.close();

  return (
    <div className="relative shrink-0">
      <button type="button" aria-label={`${tips.length} tips for ${destination.name}`} aria-haspopup="dialog" onClick={open} className="tips-paper relative grid size-11 place-items-center rounded-full shadow-[0_2px_10px_rgb(0_0_0/0.35)]">
        <Icon name="bulb" className="size-6 text-brand" />
        {left > 0 && <span aria-hidden="true" className="absolute -top-1 -right-1 grid size-5 place-items-center rounded-full bg-amber text-xs font-semibold text-[#2b1c00]">{left}</span>}
      </button>
      <div role="status" data-showing={showing} className="tips-paper tips-pop">
        {left > 0 && (
          <>
            <button type="button" tabIndex={showing ? 0 : -1} onClick={open} className="flex min-w-0 flex-1 items-start gap-3 py-3 pl-3 text-left text-sm leading-snug">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white text-brand"><Icon name={tips[next][0]} className="size-[1.125rem]" /></span>
              <span className="min-w-0 pt-1">{tips[next][1]}</span>
            </button>
            <button type="button" tabIndex={showing ? 0 : -1} aria-label="Stop showing tips" onClick={stop} className="grid size-11 shrink-0 place-items-center">
              <Icon name="close" className="size-4 opacity-60" />
            </button>
          </>
        )}
      </div>
      <dialog ref={sheet} aria-labelledby="tips-sheet" className="tips-paper tips-sheet"
        onClick={(e) => { if (e.target === e.currentTarget) close(); }}
        onTouchStart={(e) => { touchedAt.current = e.touches[0].clientY; }}
        onTouchEnd={(e) => { if (sheet.current?.scrollTop === 0 && e.changedTouches[0].clientY - touchedAt.current > 60) close(); }}>
        <div className="px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <span aria-hidden="true" className="mx-auto mb-5 block h-1 w-10 rounded-full bg-brand/40" />
          <Title id="tips-sheet" place={destination.name} />
          <TipList tips={tips} />
          <button type="button" onClick={close} className="mt-7 min-h-12 w-full rounded-full bg-brand font-medium text-white transition hover:bg-brand-dark">Got it</button>
        </div>
      </dialog>
    </div>
  );
}
