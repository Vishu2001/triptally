import type { Metadata } from "next";

import Analytics from "@/components/Analytics";
import { Scene } from "@/components/DestinationPhoto";
import Footer from "@/components/Footer";
import Logo from "@/components/Logo";
import { PHOTOS } from "@/components/photos";
import Account from "@/components/Profile";
import { SharePageButton } from "@/components/ShareButton";
import TipsNote from "@/components/TipsNote";
import TripCosts from "@/components/TripCosts";
import TripTitle from "@/components/TripTitle";
import WhatToEat from "@/components/WhatToEat";
import { photosOf } from "@/lib/photo";
import { PLACES } from "@/lib/places";
import { previewOf, savedAbout, savedCityCosts, savedTripCost } from "@/lib/savedTrips";
import { TRIP_PLACES } from "@/lib/tripPlaces";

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
  const { name, similar: like } = PLACES[place], about = await savedAbout(place), first = await savedTripCost(place);
  const similar = like.split(" "), prices = first && (await savedCityCosts(first.example.city));
  const photos = Object.fromEntries((first?.sights ?? []).flatMap((s) => s.stops).map((stop) => [stop, photosOf(about.photos, stop)] as const).filter(([, shots]) => shots.length > 0));
  return (
    <div className="trip-page place-page relative isolate flex-1">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10"><Scene place={place} strip shown /></div>
      <header className="mx-auto flex h-(--top) max-w-[1480px] items-center justify-between px-3 pt-[env(safe-area-inset-top)] sm:px-5 lg:px-10">
        <div className="max-lg:origin-left max-lg:scale-90"><Logo /></div>
        <div className="flex gap-2">
          <SharePageButton title={`${name} trip cost`} text={`What a trip to ${name} costs, from your city.`} />
          <a href={`/?destination=${place}`} className="bar-button bar-pill">Plan a trip</a>
          <Account places={TRIP_PLACES} />
        </div>
      </header>
      <main className="mx-auto w-full max-w-[1480px] px-3 pb-10 sm:px-5 lg:px-10">
        <TripTitle look={place} strip bare={false} name={name} line="Trip cost from your city" />
        <TripCosts place={place} first={first} photos={photos}
          food={<WhatToEat destination={{ name }} dishes={about.dishes} />}
          tips={<TipsNote place={name} tips={about.tips} />}
          similar={similar.map((key) => ({ key, name: PLACES[key].name, hook: PLACES[key].hook, focus: PHOTOS[key].focus }))}
          prices={prices?.places.filter((p) => similar.includes(p.destination)) ?? []} />
      </main>
      <Footer />
      <Analytics />
    </div>
  );
}
