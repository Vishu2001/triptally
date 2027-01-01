import { PHOTOS } from "@/components/photos";
import { PLACES } from "./places";

/** What it takes to show a saved trip: the place's name, and the part of its photo that matters. */
export type TripPlaces = Record<string, { name: string; focus: string }>;

/** Every place. Both files it comes from are long, so a page that doesn't have them yet gets this from the server. */
export const TRIP_PLACES: TripPlaces = Object.fromEntries(Object.entries(PLACES).map(([place, { name }]) => [place, { name, focus: PHOTOS[place].focus }]));
