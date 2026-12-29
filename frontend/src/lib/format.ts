import type { PhotoName } from "@/components/Photo";

/** ₹1,23,456 (Indian digit grouping). */
export const inr = (amount: number) => "₹" + Math.round(amount).toLocaleString("en-IN");

/** A cost's small print the way people write it: "1 meal(s) each way · 4 × ₹300" becomes "1 meal each way, 4 × ₹300". */
export const plainDetail = (detail: string) =>
  detail.replace(/\b(\d+) (\w+)\(s\)/g, (_, n: string, word: string) => `${n} ${word}${n === "1" ? "" : "s"}`).replaceAll(" · ", ", ");

/** "Goa, Manali or Ooty". */
export const either = (words: string[], or = "or") => (words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} ${or} ${words.at(-1)}`);

/** Words joined by a dash stay on one line ("Oct–Feb", "Leh–Ladakh"), by a word joiner after it. */
export const joined = (text: string) => text.replaceAll("–", "–\u2060");

/** A photo of the stay per travel style, by the name it's shown with (that's what a plan holds too). */
export const STAY_PHOTOS: Record<string, PhotoName> = { Backpacker: "homestay", Comfort: "hotel", Premium: "pool", Luxury: "palace" };

/** Where each style sleeps, the quickest way to tell them apart. */
export const TIER_STAYS: Record<string, string> = { budget: "Homestays", standard: "3-star hotels", luxury: "4-star hotels", premium: "5-star resorts" };

/** "2026-12-14" → "14 Dec 2026", read as a calendar date (no time-zone shift). */
export function shortDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}
