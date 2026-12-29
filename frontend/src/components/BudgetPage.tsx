import Link from "next/link";

import { cheapestTrips, FIRST_WISH } from "@/lib/budgetTrips";
import { savedBudgetTrips } from "@/lib/savedTrips";
import { TRIP_CITIES } from "@/lib/weekendCities.mjs";
import Analytics from "./Analytics";
import BudgetTrips, { type CityIdea } from "./BudgetTrips";
import { Scene } from "./DestinationPhoto";
import Logo from "./Logo";
import { PHOTOS } from "./photos";
import { SharePageButton } from "./ShareButton";

const FOCUS = Object.fromEntries(Object.entries(PHOTOS).map(([place, { focus }]) => [place, focus]));

/** What the first budget opens from each big city. Its photo is of a place that no city before it has. */
async function cityIdeas(): Promise<CityIdea[]> {
  const answers = await Promise.all(TRIP_CITIES.map(([city]) => savedBudgetTrips(city)));
  const used = new Set<string>();
  return TRIP_CITIES.flatMap(([city, name], i) => {
    const trips = answers[i] ? cheapestTrips(answers[i], FIRST_WISH.days).filter((t) => t.destination in FOCUS) : [];
    if (trips.length === 0) return [];
    const photo = (trips.find((t) => !used.has(t.destination)) ?? trips[0]).destination;
    used.add(photo);
    return [{ city, name, photo, places: trips.map((t) => ({ name: t.name, price: t.price })) }];
  });
}

// "Where can we go for ₹5,000?": one page to start from any place (app/budget-trips), and one for each big city.
export default async function BudgetPage({ city }: { city: string | null }) {
  const [first, cities] = await Promise.all([city ? savedBudgetTrips(city) : null, city ? [] : cityIdeas()]);
  return (
    <div className="trip-page weekends-page trips-page budget-page relative isolate flex-1">
      <header className="mx-auto flex h-(--top) max-w-[1480px] items-center justify-between px-3 pt-[env(safe-area-inset-top)] sm:px-5 lg:px-10">
        <div className="max-lg:origin-left max-lg:scale-90"><Logo /></div>
        <div className="flex gap-2">
          <SharePageButton title="Where can we go?" text="Every place our budget takes us to, with what each trip costs." />
          <Link href="/" className="bar-button bar-pill">Plan a trip</Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[1480px] px-3 pb-10 sm:px-5 lg:px-10">
        <BudgetTrips city={city} first={first} cities={cities} focus={FOCUS} wall={<Scene place="wall" shown />} />
      </main>
      <footer className="mx-auto flex w-full max-w-[1480px] flex-wrap justify-between gap-x-8 gap-y-2 px-5 py-8 text-sm text-muted lg:px-10">
        <nav aria-label="More pages" className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/trips" prefetch={false} className="underline underline-offset-2 hover:text-ink">Trips from your city</Link>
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
