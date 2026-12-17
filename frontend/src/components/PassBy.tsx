"use client";

import { useEffect, useRef, useState } from "react";

import { inr } from "@/lib/format";
import { hasChildren } from "@/lib/party";
import Photo from "./Photo";
import type { Mode, Plan, TravelOption } from "@/lib/types";

// A passing detail, not content: each time the trip or its transport changes, its headline appears
// for a moment, then fades. Ask for a bus where no bus goes and a struck-out photo shakes its head.
// It sits along the top edge of the results, over the photo. Scrolled further down, it shows at the
// top of the screen instead (or the bottom, on a phone that's still at the form), so whoever
// changed something always sees it. It takes no room, ignores clicks and is hidden from screen
// readers: the ticket says the same. Place it in a `relative` box around the results.

const NOUN: Record<Mode, string> = { train: "train", bus: "bus", flight: "flight", cab: "road trip" };
const BY: Record<Mode, string> = { train: "by train", bus: "by bus", flight: "by flight", cab: "by road" };

type Spot = "edge" | "top" | "bottom";

export default function PassBy({ plan, option }: { plan: Plan; option: TravelOption }) {
  const { mode } = option;
  const asked = plan.requestedMode;
  const place = plan.destination.name;
  const noRoute = asked !== "any" && asked !== mode;
  const headline = noRoute ? `Alas, no ${NOUN[asked]} to ${place}` : `${plan.days} days in ${place} ${BY[mode]}`;
  const detail = noRoute ? `Try ${BY[mode]} instead` : `${inr(option.perPerson)} ${hasChildren(plan) ? "per adult" : "each"}`;
  const marker = useRef<HTMLSpanElement>(null);
  const [spot, setSpot] = useState<Spot>("edge");

  // Is the edge of the results on screen? If not, was it scrolled past, or is it still to come?
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) =>
      setSpot(entry.isIntersecting ? "edge" : entry.boundingClientRect.top < 0 ? "top" : "bottom"));
    observer.observe(marker.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-18 bottom-0 z-20">
      <span ref={marker} className="absolute top-0 h-px w-full" />
      {/* Keyed by what was asked for, so every new choice sets off a new run. */}
      <div key={`${plan.requestedMode}-${mode}-${plan.destination.key}`} className="pass-by" data-spot={spot} data-mode={noRoute ? "none" : mode}
        style={{ "--words": headline.length, "--all": headline.length + detail.length } as React.CSSProperties}>
        <p className="pass-by-text font-label font-bold uppercase">
          <span className="flex items-center gap-[0.35em]">
            {noRoute && (
              <span className="pass-by-no relative text-coral">
                <Photo name={asked} className="size-[1.15em] grayscale" />
                <span className="absolute inset-x-[-12%] top-1/2 h-[0.09em] -rotate-45 rounded-full bg-current" />
              </span>
            )}
            {headline}
          </span>
          <span className={noRoute ? "text-[0.7em] text-white/75" : "text-hero-accent"}>{detail}</span>
        </p>
      </div>
    </div>
  );
}
