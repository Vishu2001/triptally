import type { Metadata } from "next";

import { PHOTOS } from "@/components/photos";
import VoteView from "@/components/VoteView";
import { cheapestTrips } from "@/lib/budgetTrips";
import { previewOf, savedBudgetTrips } from "@/lib/savedTrips";
import { TRIP_PLACES } from "@/lib/tripPlaces";
import type { Poll } from "@/lib/types";

const title = "Vote with friends on where to go: a trip poll with prices";
const description = "Can’t agree on a trip? Pick 2 to 5 places, send one link on WhatsApp and let your friends vote. Each place shows what it costs per person.";

// Not one fixed address for the page (canonical, og:url): an app that follows it would drop the vote from a shared link.
export const metadata: Metadata = {
  title,
  description,
  openGraph: { type: "website", siteName: "TripTally", locale: "en_IN", title: "Where should we go?", description: "Tap the place you’d like.", ...previewOf("vote", "Where should we go? Vote with friends") },
};

const FOCUS = Object.fromEntries(Object.entries(PHOTOS).map(([place, { focus }]) => [place, focus]));

/** A poll to try, with real trips. */
async function example(): Promise<Poll | null> {
  const answer = await savedBudgetTrips("central");
  if (!answer) return null;
  const all = cheapestTrips(answer, 5), trips = ["udaipur", "manali", "rishikesh"].flatMap((place) => all.find((t) => t.destination === place) ?? []);
  return {
    id: "", from: "Delhi", zone: "central", city: null, town: null, lat: null, lng: null, people: answer.people, children: 0, toddlers: 0, infants: 0,
    trips: trips.map(({ destination, name, days, tier, mode, nights, hoursOneWay, price }) => ({ destination, name, days, tier, mode, nights, hoursOneWay, perPerson: price, startDate: null, oneStop: false })),
    votes: [{ name: "Riya", place: "manali" }, { name: "Kabir", place: "udaipur" }, { name: "Sana", place: "manali" }],
  };
}

export default async function VotePage() {
  return <VoteView example={await example()} focus={FOCUS} tripPlaces={TRIP_PLACES} />;
}
