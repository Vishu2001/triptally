"use client";

import { useCallback, useState } from "react";

import { FIRST_DESTINATION } from "@/lib/places";
import type { Catalog } from "@/lib/types";

import Analytics from "./Analytics";
import DestinationPhoto from "./DestinationPhoto";
import Footer from "./Footer";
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
      <Footer />
      <Analytics />
    </div>
  );
}
