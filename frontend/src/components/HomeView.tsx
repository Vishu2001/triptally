"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { FIRST_DESTINATION, PLACES } from "@/lib/places";
import { applyMood } from "@/lib/themes";

import Analytics from "./Analytics";
import DestinationPhoto from "./DestinationPhoto";
import Logo from "./Logo";
import Planner from "./Planner";
import ProTip from "./ProTip";

// The home page's interactive part. The hero and the planner share one piece of state:
// the destination being planned, which picks the hero's photo and the page's accent.
export default function HomeView() {
  const [destination, setDestination] = useState(FIRST_DESTINATION);
  const place = PLACES[destination];
  useEffect(() => applyMood(destination), [destination]);

  return (
    <div className="trip-page relative isolate flex-1">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10">
        <DestinationPhoto destination={destination} />
      </div>
      <header id="home">
        <div className="mx-auto flex min-h-[21rem] max-w-[1480px] flex-col justify-between px-5 pb-26 sm:px-8 lg:min-h-[clamp(28rem,57svh,40rem)] lg:px-10 lg:pb-28">
          <div className="h-16 lg:hidden" />
          <div className="hidden items-center justify-between gap-2 pt-6 lg:flex">
            <Logo />
            <span className="whitespace-nowrap rounded-full bg-black/50 px-2 py-1.5 text-[0.6875rem] font-semibold text-white sm:px-3 sm:text-sm">From any town in India</span>
          </div>
          <div className="flex flex-col justify-between gap-5 pt-8 lg:flex-row lg:items-end lg:gap-8">
            <div>
              <h1 className="text-[clamp(2rem,9.2vw,4.75rem)] leading-[1.03] tracking-[-0.05em] text-white lg:text-[clamp(3rem,5.8vw,4.75rem)]">
                Pack your bags.
                <em className="block font-serif font-normal tracking-[-0.04em] text-[#ffebc9]">We&rsquo;ll do the maths.</em>
              </h1>
              <p className="mt-4 max-w-md text-base leading-snug text-white sm:text-lg">
                Estimate each person&rsquo;s share of travel, stays and meals, door to door.
              </p>
            </div>
            {place && <ProTip key={destination} place={place.name} tips={place.tips} />}
          </div>
        </div>
      </header>

      <div>
        <main className="relative mx-auto w-full max-w-[1480px] px-3 pt-6 pb-10 sm:px-5 lg:px-10">
          <Planner onDestinationChange={setDestination} />
        </main>
        <footer className="mx-auto flex w-full max-w-[1480px] flex-wrap justify-between gap-2 px-5 py-8 text-sm text-muted lg:px-10">
          <span>TripTally · <Link href="/privacy" className="underline underline-offset-2 hover:text-ink">Privacy</Link></span>
          <span>
            Prices are planning estimates, not live fares. Towns and distances ©{" "}
            <a href="https://www.openstreetmap.org/copyright" className="underline underline-offset-2 hover:text-ink">OpenStreetMap</a> contributors.
          </span>
        </footer>
      </div>
      <Analytics />
    </div>
  );
}
