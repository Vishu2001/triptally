"use client";

import { useEffect, useState } from "react";

import { tripLine } from "@/lib/modes";
import { perWho } from "@/lib/party";
import type { Plan, TravelOption } from "@/lib/types";
import RollingPrice from "./RollingPrice";
import { ShareSheetButton } from "./ShareButton";

// Laptops: once the ticket has scrolled away, its price stays at the top of the results. The form is always in reach
// there, so whatever is changed in it still shows at once. Phones have their own bars (MobileNav.tsx).
export default function TripBar({ plan, option, busy }: { plan: Plan; option: TravelOption; busy: boolean }) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const price = document.getElementById("price");
    if (!price) return;
    const observer = new IntersectionObserver(([entry]) => setShown(!entry.isIntersecting && entry.boundingClientRect.top < 0));
    observer.observe(price);
    return () => observer.disconnect();
  }, [plan]);

  return (
    <div className="trip-bar" data-shown={shown} inert={!shown}>
      <div className="paper trip-bar-card @container">
        <p className="min-w-0 flex-1 truncate @max-xl:leading-tight @max-xl:whitespace-normal">
          <b className="mr-3 text-xl leading-none font-semibold tracking-(--tight) @max-xl:mr-0 @max-xl:text-base">{plan.destination.name}</b>
          <span className="text-muted @max-xl:hidden">{tripLine(plan)}</span>
        </p>
        <p className="whitespace-nowrap">
          <b className="text-[1.5rem] leading-none font-semibold tracking-(--tight)"><RollingPrice amount={option.perPerson} /></b>
          <span className="ml-1.5 text-sm text-muted">{perWho(plan)}</span>
        </p>
        <ShareSheetButton plan={plan} option={option} disabled={busy} />
      </div>
    </div>
  );
}
