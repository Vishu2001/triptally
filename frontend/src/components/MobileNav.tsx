"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { bookingLinks, startCity } from "@/lib/booking";
import { inr } from "@/lib/format";
import { hasChildren } from "@/lib/party";
import type { Plan, TravelOption } from "@/lib/types";
import { OPEN_DATES } from "./DateBanner";
import Icon, { type IconName } from "./Icon";
import Logo from "./Logo";
import { ShareSheetButton } from "./ShareButton";
import { TipsButton } from "./Tips";

type Props = {
  plan: Plan | null; option?: TravelOption; busy: boolean; suggestions: boolean;
  /** Opens the form, which is folded away on a phone while a plan is on screen. */
  onEdit: () => void;
};

const people = (n: number) => `${n} ${n === 1 ? "person" : "people"}`;

export default function MobileNav({ plan, option, busy, suggestions, onEdit }: Props) {
  const menu = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const dismiss = () => menu.current?.close();
    desktop.addEventListener("change", dismiss);
    return () => desktop.removeEventListener("change", dismiss);
  }, []);

  // Keep section jumps out of the shared trip URL and the browser's history.
  function jump(id: string) {
    menu.current?.close();
    if (id === "plan" && plan) return onEdit();
    if (id === "ways") {
      // The ways to travel are in the form, which is folded away: unfold it first.
      window.dispatchEvent(new Event(OPEN_DATES));
      requestAnimationFrame(() => requestAnimationFrame(() => scrollTo(id)));
      return;
    }
    scrollTo(id);
  }

  function scrollTo(id: string) {
    const target = document.getElementById(id);
    if (!target) return;
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }

  const links: [string, string, IconName][] = [
    ["plan", plan ? "Edit trip" : "Plan your trip", "pin"],
    ["trip-results", plan ? "Trip summary" : suggestions ? "Suggested trips" : "Browse destinations", "ticket"],
  ];
  if (plan) links.push(["ways", "Compare transport", "train"]);
  if (plan && option) {
    links.push(["itinerary", "Day-by-day itinerary", "calendar"], ["costs", "Cost breakdown", "receipt"]);
    if (hasChildren(plan)) links.push(["children", "Child fares", "users"]);
    if (bookingLinks(plan, option).length) links.push(["book", "Book this trip", "sign"]);
    links.push(["share", "Share or copy link", "share"]);
  }
  links.push(["home", "Back to top", "next"]);

  return (
    <>
    <div className="fixed inset-x-0 top-0 z-40 bg-[#17181a]/95 pt-[env(safe-area-inset-top)] text-white shadow-md backdrop-blur-md lg:hidden">
      <div className="flex h-16 items-center gap-2 px-3">
        <button type="button" aria-label="Open trip menu" aria-haspopup="dialog"
          className="grid size-11 shrink-0 place-items-center rounded-full bg-white/10" onClick={() => menu.current?.showModal()}>
          <Icon name="menu" className="size-6" />
        </button>
        {plan && option ? (
          <>
            {/* The trip in one line: tap it for the summary, Edit for the form. */}
            <button type="button" className="min-w-0 flex-1 text-left" onClick={() => jump("trip-results")}>
              {/* A long start is cut short before the destination is. */}
              <span className="flex gap-1 text-[0.9375rem] font-bold">
                <span className="min-w-0 truncate">{plan.startTown ?? startCity(plan)}</span>
                <span className="max-w-[75%] shrink-0 truncate">→ {plan.destination.name}</span>
              </span>
              <span className="block truncate text-xs text-white/80">{[`${plan.days} days`, people(plan.people), plan.tier].join(" · ")}</span>
            </button>
            <TipsButton key={plan.destination.key} destination={plan.destination} />
            <button type="button" onClick={onEdit} className="min-h-11 shrink-0 rounded-full border-[1.5px] border-hero-accent px-4 text-sm font-semibold text-hero-accent">Edit</button>
          </>
        ) : (
          <>
            <div className="origin-left scale-90"><Logo /></div>
            <button type="button" onClick={() => jump("plan")} className="ml-auto min-h-11 shrink-0 text-sm font-semibold text-hero-accent">Plan trip ↓</button>
          </>
        )}
      </div>
      <dialog ref={menu} aria-labelledby="trip-menu-title" onClick={(e) => { if (e.target === e.currentTarget) menu.current?.close(); }}
        className="paper fixed inset-0 m-0 h-dvh max-h-dvh w-[min(21rem,90vw)] max-w-none overflow-y-auto bg-card backdrop:bg-black/60">
        <div className="min-h-full p-5 pt-[max(1rem,env(safe-area-inset-top))]">
          <div className="flex items-center justify-between">
            <h2 id="trip-menu-title" className="text-2xl">Trip menu</h2>
            <button type="button" aria-label="Close trip menu" className="grid size-11 place-items-center" onClick={() => menu.current?.close()}>
              <Icon name="close" className="size-6" />
            </button>
          </div>
          <nav aria-label="Trip sections" className="mt-4 divide-y divide-line border-y border-line">
            {links.map(([id, label, icon]) => (
              <button key={id} type="button" onClick={() => jump(id)} className="flex min-h-13 w-full items-center gap-3 text-left font-semibold">
                <Icon name={icon} className={id === "home" ? "size-5 -rotate-90 text-brand" : "size-5 text-brand"} />
                {label}
              </button>
            ))}
          </nav>
          <Link href="/privacy" onClick={() => menu.current?.close()} className="mt-5 inline-block text-sm text-muted underline">Privacy and cookies</Link>
        </div>
      </dialog>
    </div>
    {/* The price and the share button sit at the bottom, where a thumb reaches them. */}
      {plan && option && (
        <div className="price-bar fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-white/10 bg-[#17181a]/95 px-4 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] text-white backdrop-blur-md lg:hidden">
          <button type="button" className="min-w-0 flex-1 text-left" onClick={() => jump("costs")}>
            <span className="block truncate text-xl font-bold">{inr(option.perPerson)} <span className="text-xs font-medium text-white/80">{hasChildren(plan) ? "per adult" : "each"}</span></span>
            <span className="block truncate text-xs text-white/80">Group total {inr(option.total)}</span>
          </button>
          <ShareSheetButton plan={plan} option={option} disabled={busy} />
        </div>
      )}
    </>
  );
}
