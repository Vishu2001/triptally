import type { Metadata } from "next";

import BudgetPage from "@/components/BudgetPage";
import { titleFrom } from "@/lib/budgetTrips";
import { previewOf } from "@/lib/savedTrips";
import { TRIP_CITIES } from "@/lib/weekendCities.mjs";

const title = titleFrom(null);
const description = `Say how much each of you can spend and see every place it takes you to from your city: ${TRIP_CITIES.slice(0, 4).map(([, name]) => name).join(", ")} or anywhere else in India.`;

// Not one fixed address for the page (canonical, og:url): an app that follows it would drop the city from a shared link.
export const metadata: Metadata = {
  title,
  description,
  openGraph: { type: "website", siteName: "TripTally", locale: "en_IN", title, description, ...previewOf("budget-trips", "Where can we go for ₹5,000?") },
};

export default function BudgetTripsPage() {
  return <BudgetPage city={null} />;
}
