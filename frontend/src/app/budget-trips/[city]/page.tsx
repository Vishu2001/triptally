import type { Metadata } from "next";

import BudgetPage from "@/components/BudgetPage";
import { cheapestTrips, cityOfSlug, FIRST_WISH, slugOf, titleFrom } from "@/lib/budgetTrips";
import { previewOf, savedBudgetTrips } from "@/lib/savedTrips";
import { TRIP_CITIES } from "@/lib/weekendCities.mjs";

/** One page for each big city, made when the site is built. */
export const dynamicParams = false;
export const generateStaticParams = () => TRIP_CITIES.map(([city]) => ({ city: slugOf(city) }));

/** What some still call them, and type into a search. */
const ALSO: Record<string, string> = { bengaluru: "Bangalore", visakhapatnam: "Vizag", kochi: "Cochin" };

export async function generateMetadata({ params }: PageProps<"/budget-trips/[city]">): Promise<Metadata> {
  const key = cityOfSlug((await params).city)!, name = Object.fromEntries(TRIP_CITIES)[key];
  const answer = await savedBudgetTrips(key);
  const some = answer && cheapestTrips(answer, FIRST_WISH.days).slice(0, 3).map((t) => t.name);
  const title = titleFrom(name);
  const description = `Every place you can go from ${name}${key in ALSO ? ` (${ALSO[key]})` : ""} for ₹5,000, ₹10,000 or more${some?.length ? `: ${some.join(", ")} and others` : ""}. Each with the cost per person of travel, stay and food.`;
  return {
    title,
    description,
    openGraph: { type: "website", siteName: "TripTally", locale: "en_IN", title, description, ...previewOf("budget-trips", "Where can we go for ₹5,000?") },
  };
}

export default async function BudgetCityPage({ params }: PageProps<"/budget-trips/[city]">) {
  return <BudgetPage city={cityOfSlug((await params).city)!} />;
}
