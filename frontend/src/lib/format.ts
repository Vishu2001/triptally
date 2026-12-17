import type { PhotoName } from "@/components/Photo";

/** ₹1,23,456 (Indian digit grouping). */
export const inr = (amount: number) => "₹" + Math.round(amount).toLocaleString("en-IN");

/** A photo of the stay per travel style, by the name it's shown with (that's what a plan holds too). */
export const STAY_PHOTOS: Record<string, PhotoName> = { Backpacker: "homestay", Comfort: "hotel", Premium: "pool", Luxury: "palace" };

/** Where each style sleeps, the quickest way to tell them apart. */
export const TIER_STAYS: Record<string, string> = { budget: "Homestays", standard: "3-star hotels", luxury: "4-star hotels", premium: "5-star resorts" };

/** Three-letter code for the boarding pass, e.g. Mussoorie → MUS. */
export const placeCode = (name: string) => name.replace(/[^A-Za-z]/g, "").slice(0, 3).toUpperCase();

/**
 * Travel time without mixing up the two numbers: "~1.5h flight · ~3h door to door".
 * A cab goes door to door, so it has only one.
 */
export const travelTime = (o: { mode: string; label: string; hoursOneWay: number; travelHours: number }) =>
  o.mode === "cab" ? `~${o.hoursOneWay}h drive, door to door` : `~${o.travelHours}h ${o.label.toLowerCase()} · ~${o.hoursOneWay}h door to door`;

/** "2026-12-14" → "14 Dec 2026", read as a calendar date (no time-zone shift). */
export function shortDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}
