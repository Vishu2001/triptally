import type { Metadata } from "next";
import Link from "next/link";

import Analytics from "@/components/Analytics";
import { Scene } from "@/components/DestinationPhoto";
import Logo from "@/components/Logo";
import { PHOTOS } from "@/components/photos";
import { SharePageButton } from "@/components/ShareButton";
import TipsNote from "@/components/TipsNote";
import TripCosts from "@/components/TripCosts";
import TripTitle from "@/components/TripTitle";
import WhatToEat from "@/components/WhatToEat";
import { dishesOf } from "@/lib/food";
import { photosOf } from "@/lib/placePhotos";
import { HOOKS, PLACES, SIMILAR } from "@/lib/places";
import { previewOf, savedCityCosts, savedTripCost } from "@/lib/savedTrips";

/** One page for each place, made when the site is built. */
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(PLACES).map((place) => ({ place }));

export async function generateMetadata({ params }: PageProps<"/trips/[place]">): Promise<Metadata> {
  const { place } = await params;
  const { name } = PLACES[place], cost = await savedTripCost(place);
  // No price in here: it would grow old in a list of search results, or in a chat.
  const from = cost && [cost.example.name, cost.example.city === "central" ? "Mumbai" : "Delhi"].join(", ");
  const title = `${name} trip cost from ${from ? `${from} and ${cost.from.length - 2} more cities` : "your city"}`;
  const description = `What each person pays for ${cost?.nights ?? "a few"} nights in ${name}: travel from your city, hotel, food and sightseeing. With a plan for each day, what to eat and when to go.`;
  return {
    title,
    description,
    alternates: { canonical: `/trips/${place}` },
    openGraph: { type: "website", siteName: "TripTally", locale: "en_IN", title, description, ...previewOf(place, `${name}: trip cost from your city`) },
  };
}

export default async function PlacePage({ params }: PageProps<"/trips/[place]">) {
  const { place } = await params;
  const { name, tips } = PLACES[place], first = await savedTripCost(place);
  const similar = SIMILAR[place].split(" "), prices = first && (await savedCityCosts(first.example.city));
  const photos = Object.fromEntries((first?.sights ?? []).flatMap((s) => s.stops).map((stop) => [stop, photosOf(place, stop)] as const).filter(([, shots]) => shots.length > 0));
  return (
    <div className="trip-page place-page relative isolate flex-1">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10"><Scene place={place} strip shown /></div>
      <header className="mx-auto flex h-(--top) max-w-[1480px] items-center justify-between px-3 pt-[env(safe-area-inset-top)] sm:px-5 lg:px-10">
        <div className="max-lg:origin-left max-lg:scale-90"><Logo /></div>
        <div className="flex gap-2">
          <SharePageButton title={`${name} trip cost`} text={`What a trip to ${name} costs, from your city.`} />
          <a href={`/?destination=${place}`} className="bar-button bar-pill">Plan a trip</a>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[1480px] px-3 pb-10 sm:px-5 lg:px-10">
        <TripTitle look={place} strip bare={false} name={name} line="Trip cost from your city" />
        <TripCosts place={place} first={first} photos={photos}
          food={<WhatToEat destination={{ name }} dishes={dishesOf(place)} />}
          tips={<TipsNote place={name} tips={tips} />}
          similar={similar.map((key) => ({ key, name: PLACES[key].name, hook: HOOKS[key], focus: PHOTOS[key].focus }))}
          prices={prices?.places.filter((p) => similar.includes(p.destination)) ?? []} />
      </main>
      <footer className="mx-auto flex w-full max-w-[1480px] flex-wrap justify-between gap-x-8 gap-y-2 px-5 py-8 text-sm text-muted lg:px-10">
        <nav aria-label="More pages" className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/trips" prefetch={false} className="underline underline-offset-2 hover:text-ink">All places</Link>
          <Link href="/budget-trips" prefetch={false} className="underline underline-offset-2 hover:text-ink">Trips by budget</Link>
          <Link href="/vote" prefetch={false} className="underline underline-offset-2 hover:text-ink">Vote with friends</Link>
          <Link href="/long-weekends-2027" prefetch={false} className="underline underline-offset-2 hover:text-ink">Long weekends 2027</Link>
          <Link href="/privacy" prefetch={false} className="underline underline-offset-2 hover:text-ink">Privacy</Link>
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
