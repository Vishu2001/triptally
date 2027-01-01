import type { Metadata } from "next";
import Link from "next/link";

import AllTrips, { type PlaceCard, type Trip } from "@/components/AllTrips";
import Analytics from "@/components/Analytics";
import { Scene } from "@/components/DestinationPhoto";
import Footer from "@/components/Footer";
import Logo from "@/components/Logo";
import { PHOTOS } from "@/components/photos";
import Account from "@/components/Profile";
import { SharePageButton } from "@/components/ShareButton";
import { KINDS, PLACES, REGIONS } from "@/lib/places";
import { previewOf, savedTripCost } from "@/lib/savedTrips";
import { cheapest } from "@/lib/tripCosts";
import { TRIP_PLACES } from "@/lib/tripPlaces";

const COUNT = Object.keys(PLACES).length;
const title = "Trips from your city, and what each one costs";
const description =
  `${COUNT} places in India with the cost of a trip per person from 16 cities, cheapest first: travel by train, bus, road or flight, hotel, food and sightseeing.`;

// Not one fixed address for the page (canonical, og:url): an app that follows it would drop the city from a shared link.
export const metadata: Metadata = {
  title,
  description,
  openGraph: { type: "website", siteName: "TripTally", locale: "en_IN", title, description, ...previewOf("trips", "Trips from your city: what each place costs") },
};

/** Every place with its price from the big city its own page explains, from the copies saved with the site. */
async function savedTrips(): Promise<Trip[]> {
  const costs = await Promise.all(Object.keys(PLACES).map(savedTripCost));
  return costs.flatMap((cost) => {
    const city = cost?.example.city, from = cost?.from.find((row) => row.city === city), way = from && cheapest(from);
    return cost && city && way ? [{ destination: cost.destination, name: cost.name, nights: cost.nights, city, way }] : [];
  });
}

const regionOf = (state?: string) => REGIONS.find(({ states }) => state && states.includes(state))?.name ?? "";

const cards = async (): Promise<Record<string, PlaceCard>> => Object.fromEntries(await Promise.all(Object.keys(PLACES).map(async (place) => [place, {
  focus: PHOTOS[place].focus, kinds: KINDS.filter(({ places }) => places.includes(place)).map(({ name }) => name), region: regionOf((await savedTripCost(place))?.state),
}])));

export default async function TripsPage() {
  const first = await savedTrips();
  return (
    <div className="trip-page weekends-page trips-page relative isolate flex-1">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10"><Scene place="gangtok" shown /></div>
      <header className="mx-auto flex h-(--top) max-w-[1480px] items-center justify-between px-3 pt-[env(safe-area-inset-top)] sm:px-5 lg:px-10">
        <div className="max-lg:origin-left max-lg:scale-90"><Logo /></div>
        <div className="flex gap-2">
          <SharePageButton title="Trips from your city" text={`${COUNT} places, and what a trip to each one costs from your city.`} />
          <Link href="/" className="bar-button bar-pill">Plan a trip</Link>
          <Account places={TRIP_PLACES} />
        </div>
      </header>
      <main className="mx-auto w-full max-w-[1480px] px-3 pb-10 sm:px-5 lg:px-10">
        <div className="trip-title" data-tall="dark" data-wide="dark" data-tall-at="tl" data-wide-at="tl">
          <h1 className="trip-headline"><span>Trips from</span> <span>your city</span></h1>
          <p className="trip-line">{COUNT} places, and what each one costs.</p>
        </div>
        <AllTrips first={first} places={await cards()} kinds={KINDS.map(({ name }) => name)} regions={REGIONS.map(({ name }) => name)} />
        {/* The API couldn't be reached while the site was built: the places at least, without prices. */}
        {first.length === 0 && (
          <ul className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-lg">
            {Object.entries(PLACES).map(([place, { name }]) => <li key={place}><a href={`/trips/${place}`} className="underline underline-offset-3">{name}</a></li>)}
          </ul>
        )}
      </main>
      <Footer here="/trips" />
      <Analytics />
    </div>
  );
}
