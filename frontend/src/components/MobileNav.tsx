"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useAccount } from "@/lib/account";
import { bookingLinks, startCity } from "@/lib/booking";
import { inr } from "@/lib/format";
import { tripLine } from "@/lib/modes";
import { smoothly } from "@/lib/motion";
import { useMyTrips } from "@/lib/myTrips";
import { hasChildren, people, perWho } from "@/lib/party";
import { signIn, useCanSignIn } from "@/lib/signIn";
import type { Plan, TravelOption } from "@/lib/types";
import Icon, { type IconName } from "./Icon";
import Logo from "./Logo";
import { GoogleLogo } from "./GoogleButton";
import NewTrip from "./NewTrip";
import { Initial, ProfileButton } from "./Profile";
import { ShareSheetButton } from "./ShareButton";
import { TipsButton } from "./Tips";
import { YourTripsPill } from "./YourTrips";

type Props = {
  plan: Plan | null; option?: TravelOption; folded: boolean; busy: boolean; suggestions: boolean;
  /** Opens the form, which is folded away on a phone while a plan is on screen. */
  onEdit: () => void;
  onProfile: () => void;
};

// Phones only. At the top of the page the buttons stand on the photo; further down they get a bar of their own that
// says which trip this is.
export default function MobileNav({ plan, option, folded, busy, suggestions, onEdit, onProfile }: Props) {
  const menu = useRef<HTMLDialogElement>(null);
  const [at, setAt] = useState({ top: true, form: true, price: true });
  const trips = useMyTrips(), account = useAccount(), canSignIn = useCanSignIn();
  useEffect(() => {
    const look = () => {
      const form = document.getElementById("plan")?.getBoundingClientRect();
      const price = document.getElementById("price")?.getBoundingClientRect();
      const next = {
        top: window.scrollY < 40,
        form: !form || form.height === 0 || form.bottom > 80,
        price: !!price && price.top > 64 && price.bottom < window.innerHeight,
      };
      setAt((now) => (now.top === next.top && now.form === next.form && now.price === next.price ? now : next));
    };
    const frame = requestAnimationFrame(look);
    window.addEventListener("scroll", look, { passive: true });
    window.addEventListener("resize", look);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", look);
      window.removeEventListener("resize", look);
    };
  }, [plan, folded]);
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const dismiss = () => menu.current?.close();
    desktop.addEventListener("change", dismiss);
    return () => desktop.removeEventListener("change", dismiss);
  }, []);

  // Keep section jumps out of the shared trip URL and the browser's history.
  function jump(id: string) {
    menu.current?.close();
    if (id === "plan" && folded) return onEdit();
    const target = document.getElementById(id);
    if (!target) return;
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "start", behavior: smoothly() });
  }

  const links: [string, string, IconName][] = [
    ["plan", plan ? "Edit trip" : "Plan your trip", "pin"],
    ["trip-results", plan ? "Your ticket" : suggestions ? "Suggested trips" : "Browse places", "ticket"],
  ];
  if (plan && option) {
    links.push(["compare", "Compare transport", "train"], ["itinerary", "Day by day", "calendar"], ["food", "What to eat", "utensils"], ["costs", "Trip cost", "receipt"]);
    if (hasChildren(plan)) links.push(["children", "Child fares", "users"]);
    if (bookingLinks(plan, option).length) links.push(["book", "Book this trip", "sign"]);
    links.push(["share", "Share or copy link", "share"]);
  }
  if (trips.length && !plan && !suggestions) links.push(["your-trips", "Your trips", "bookmark"]);
  links.push(["home", "Back to top", "next"]);

  return (
    <>
    <div className="top-bar lg:hidden" data-solid={!at.top}>
      <div className="flex h-16 items-center gap-2 px-3 sm:px-5">
        <button type="button" aria-label="Open trip menu" aria-haspopup="dialog" className="bar-button" onClick={() => menu.current?.showModal()}>
          <Icon name="menu" className="size-6" />
        </button>
        <div className="@container min-w-0 flex-1">
          {plan && !at.top ? (
            <button type="button" className="animate-tip-text block w-full pb-0.5 text-left" onClick={() => jump("trip-results")}>
              {/* One line high, and the second line goes on top: where both don't fit, the destination stays and the start goes. */}
              <span className="flex h-[1.5em] flex-wrap-reverse content-end gap-x-1 overflow-hidden text-[0.9375rem] leading-normal font-semibold">
                <span className="whitespace-nowrap">{plan.startTown ?? startCity(plan)} to</span>
                <span className="max-w-full truncate">{plan.destination.name}</span>
              </span>
              <span className="block truncate text-xs text-muted">{plan.days} days, {people(plan.people)}</span>
            </button>
          ) : <div className="w-fit origin-left scale-90"><Logo /></div>}
        </div>
        {plan && <TipsButton key={plan.destination.key} destination={plan.destination} quiet={!folded || busy} />}
        {plan || suggestions
          ? <button type="button" onClick={onEdit} className="bar-button bar-pill">Edit</button>
          : !at.form ? <button type="button" onClick={() => jump("plan")} className="btn animate-tip-text px-5">Plan trip</button>
          : <><YourTripsPill className="bar-button bar-pill" onJump={() => jump("your-trips")} /><ProfileButton onClick={onProfile} /></>}
      </div>
      <dialog ref={menu} aria-labelledby="trip-menu-title" onClick={(e) => { if (e.target === e.currentTarget) menu.current?.close(); }}
        className="paper fixed inset-0 m-0 h-dvh max-h-dvh w-[min(21rem,90vw)] max-w-none overflow-y-auto bg-card backdrop:bg-black/60">
        <div className="min-h-full p-5 pt-[max(1rem,env(safe-area-inset-top))]">
          <div className="flex items-center justify-between">
            <h2 id="trip-menu-title" className="text-[1.6rem]">Go to</h2>
            <button type="button" aria-label="Close trip menu" className="-mr-3.75 grid size-11 place-items-center rounded-full" onClick={() => menu.current?.close()}>
              <Icon name="close" className="size-6" />
            </button>
          </div>
          <nav aria-label="Trip sections" className="mt-4 divide-y divide-line border-y border-line">
            {account ? (
              <button type="button" aria-haspopup="dialog" onClick={() => { menu.current?.close(); onProfile(); }} className="menu-profile flex min-h-13 w-full items-center gap-3 text-left font-medium">
                <Initial name={account.name} /><span data-clarity-mask="true" className="min-w-0 truncate">{account.name}</span>
              </button>
            ) : canSignIn && (
              <button type="button" onClick={() => void signIn()} className="flex min-h-13 w-full items-center gap-3 text-left font-medium"><GoogleLogo />Sign in with Google</button>
            )}
            {(plan || suggestions) && <NewTrip className="flex min-h-13 items-center gap-3 font-medium [&>svg]:size-5 [&>svg]:text-brand" />}
            {links.map(([id, label, icon]) => (
              <button key={id} type="button" onClick={() => jump(id)} className="flex min-h-13 w-full items-center gap-3 text-left font-medium">
                <Icon name={icon} className={id === "home" ? "size-5 -rotate-90 text-brand" : "size-5 text-brand"} />
                {label}
              </button>
            ))}
            <Link href="/budget-trips" onClick={() => menu.current?.close()} className="flex min-h-13 items-center gap-3 font-medium">
              <Icon name="money" className="size-5 text-brand" />Trips by budget
            </Link>
            <Link href="/vote" onClick={() => menu.current?.close()} className="flex min-h-13 items-center gap-3 font-medium">
              <Icon name="users" className="size-5 text-brand" />Vote with friends
            </Link>
            <Link href="/trips" onClick={() => menu.current?.close()} className="flex min-h-13 items-center gap-3 font-medium">
              <Icon name="mountain" className="size-5 text-brand" />Trips from your city
            </Link>
            <Link href="/long-weekends-2027" onClick={() => menu.current?.close()} className="flex min-h-13 items-center gap-3 font-medium">
              <Icon name="calendarPlus" className="size-5 text-brand" />Long weekends 2027
            </Link>
          </nav>
          <Link href="/privacy" onClick={() => menu.current?.close()} className="mt-2 inline-flex min-h-11 items-center text-sm text-muted underline">Privacy and cookies</Link>
        </div>
      </dialog>
    </div>
    {/* The price and the share button sit at the bottom, where a thumb reaches them, while the ticket's own price is out of sight. */}
      {plan && option && (
        <div className="price-bar lg:hidden" data-away={at.price} inert={at.price}>
          <button type="button" className="@container min-w-0 flex-1 text-left" onClick={() => jump("costs")}>
            <span className="block truncate text-[1.45rem] leading-none font-semibold">{inr(option.perPerson)} <span className={`text-sm font-medium text-muted ${hasChildren(plan) ? "@max-[9.4rem]:hidden" : ""}`}>{perWho(plan)}</span></span>
            <span className="mt-1 block truncate text-sm leading-tight text-muted first-letter:uppercase">{plan.people > 1 ? <><span className="@max-[10.3rem]:hidden">Group </span>total {inr(option.total)}</> : tripLine(plan)}</span>
          </button>
          <ShareSheetButton plan={plan} option={option} disabled={busy} />
        </div>
      )}
    </>
  );
}
