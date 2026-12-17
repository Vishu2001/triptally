"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { bookingLinks } from "@/lib/booking";
import { inr } from "@/lib/format";
import { hasChildren } from "@/lib/party";
import type { Plan, TravelOption } from "@/lib/types";
import Icon, { type IconName } from "./Icon";
import Logo from "./Logo";
import { WhatsAppButton } from "./ShareButton";

type Props = { plan: Plan | null; option?: TravelOption; busy: boolean; suggestions: boolean };

export default function MobileNav({ plan, option, busy, suggestions }: Props) {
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
    links.push(["costs", "Cost breakdown", "receipt"], ["itinerary", "Day-by-day itinerary", "calendar"]);
    if (hasChildren(plan)) links.push(["children", "Child fares", "users"]);
    if (bookingLinks(plan, option).length) links.push(["book", "Book this trip", "sign"]);
    links.push(["share", "Share or copy link", "share"]);
  }
  links.push(["home", "Back to top", "next"]);

  return (
    <div className="fixed inset-x-0 top-0 z-40 bg-[#17181a]/95 pt-[env(safe-area-inset-top)] text-white shadow-md backdrop-blur-md lg:hidden">
      <div className="flex h-16 items-center gap-2 px-3">
        <button type="button" aria-label="Open trip menu" aria-haspopup="dialog"
          className="grid size-11 shrink-0 place-items-center rounded-full bg-white/10" onClick={() => menu.current?.showModal()}>
          <Icon name="menu" className="size-6" />
        </button>
        {plan && option ? (
          <>
            <button type="button" className="min-w-0 flex-1 text-left" onClick={() => jump("trip-results")}>
              <span className="block truncate text-xs text-white/80">{plan.destination.name} · {plan.days} days</span>
              <span className="block truncate text-base font-bold">{inr(option.perPerson)} <span className="text-xs font-medium">{hasChildren(plan) ? "per adult" : "each"}</span></span>
            </button>
            <WhatsAppButton plan={plan} option={option} compact disabled={busy} />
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
  );
}
