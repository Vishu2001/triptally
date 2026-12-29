"use client";

import Link from "next/link";
import { useCallback, useState } from "react";

import { FIRST_DESTINATION } from "@/lib/places";
import type { Catalog } from "@/lib/types";

import Analytics from "./Analytics";
import DestinationPhoto from "./DestinationPhoto";
import Logo from "./Logo";
import Planner from "./Planner";

// The home page's interactive part. The photo at the top is the place being planned, and the planner's title stands
// on it, so the planner says which place it is and the photo says when it's up.
export default function HomeView({ saved }: { saved: Catalog | null }) {
  const [destination, setDestination] = useState(FIRST_DESTINATION);
  /** The place whose photo is up. null: a shared link's, on its way. */
  const [look, setLook] = useState<string | null>(FIRST_DESTINATION);
  // A shared link's page never showed the start photo (app/layout.tsx), so the trip's own comes up without it.
  const [linked, setLinked] = useState(false);
  const openLink = useCallback((place: string) => {
    if (place === FIRST_DESTINATION) return;
    setDestination(place);
    setLook(null);
    setLinked(true);
  }, []);

  return (
    <div id="home" className="trip-page relative isolate flex-1">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10">
        <DestinationPhoto key={String(linked)} first={linked ? null : FIRST_DESTINATION} destination={destination} onShown={setLook} />
      </div>
      {/* On phones this row is the bar in MobileNav.tsx. The planner fills the other corner. */}
      <header className="mx-auto flex h-(--top) max-w-[1480px] items-center px-10 max-lg:invisible">
        <Logo />
      </header>
      <main className="mx-auto w-full max-w-[1480px] px-3 pb-10 sm:px-5 lg:px-10">
        <Planner saved={saved} look={look ?? destination} bare={look === null} onDestinationChange={setDestination} onOpenLink={openLink} />
      </main>
      <footer className="mx-auto flex w-full max-w-[1480px] flex-wrap justify-between gap-x-8 gap-y-2 px-5 py-8 text-sm text-muted lg:px-10">
        <nav aria-label="More pages" className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/trips" className="underline underline-offset-2 hover:text-ink">Trips from your city</Link>
          <Link href="/budget-trips" className="underline underline-offset-2 hover:text-ink">Trips by budget</Link>
          <Link href="/vote" className="underline underline-offset-2 hover:text-ink">Vote with friends</Link>
          <Link href="/long-weekends-2027" className="underline underline-offset-2 hover:text-ink">Long weekends 2027</Link>
          <Link href="/privacy" className="underline underline-offset-2 hover:text-ink">Privacy</Link>
        </nav>
        <span>
          Prices are planning estimates, not live fares. Towns and distances ©{" "}
          <a href="https://www.openstreetmap.org/copyright" className="underline underline-offset-2 hover:text-ink">OpenStreetMap</a> contributors.
        </span>
      </footer>
      <Analytics />
    </div>
  );
}
