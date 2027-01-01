import type { Metadata } from "next";
import localFont from "next/font/local";
import { getImageProps } from "next/image";

import EarlyTaps from "@/components/EarlyTaps";
import { SCENE_SIZES } from "@/components/photos";
import { NOTE_EARLY_TAPS } from "@/lib/earlyTaps";
import { SITE } from "@/lib/site";
import "./globals.css";

// One typeface for everything: large letters in a medium weight, close together (--strong and --tight in globals.css).
// It's Fustat, with its capitals and digits moved to the middle of their line (scripts/level-font.mjs), in two files
// like at Google Fonts. The second has ₹ and the letters English doesn't use, and belongs to the same family.
const sans = localFont({
  src: "./fonts/fustat-latin.woff2", weight: "200 800", variable: "--sans",
  declarations: [
    { prop: "font-family", value: "sans" },
    { prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" },
  ],
});
const sansMore = localFont({
  src: "./fonts/fustat-latin-ext.woff2", weight: "200 800", variable: "--sans-more", preload: false, adjustFontFallback: false,
  declarations: [
    { prop: "font-family", value: "sans" },
    { prop: "unicode-range", value: "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF" },
  ],
});

const title = "TripTally: know your trip's real cost before you pack";
const description =
  "Plan a trip from any town in India and see every rupee, door to door: tickets, cabs, stays and food, split per person for your travel group.";

// The preview WhatsApp and others show with a link. Its picture is opengraph-image.jpg, next to this file.
export const metadata: Metadata = {
  metadataBase: new URL(SITE),   // previews need full addresses
  title,
  description,
  openGraph: { type: "website", siteName: "TripTally", locale: "en_IN", title, description },
  twitter: { card: "summary_large_image" },
  verification: { google: "Ez5qJtRr0SNHkxc6ddPs9JDz9AAnRZCH1k7ISFS_VNM" },   // proves to Google Search Console that the site is ours: keep it
};

const { srcSet } = getImageProps({ src: "/scenes/PLACE.jpg", alt: "", fill: true, sizes: SCENE_SIZES }).props;

/**
 * Runs before anything is drawn. A shared link opens a trip, so the start page mustn't show first (Planner.tsx, globals.css),
 * and the trip's own photo (DestinationPhoto.tsx) is fetched right away. So does the link to a vote (VoteView.tsx).
 *
 * Whoever is signed in has their letter in the corner (ProfileButton in Profile.tsx) from the start.
 *
 * Until the page's files are all here: when none has arrived for 10 seconds, the connection has probably died. A browser only
 * doubts a connection after 10 silent seconds too, so asking for one small file then makes it check, and replace a dead one.
 * A trip that's still opening gets a Try again button as well.
 */
const FIRST = `{
  const page = document.documentElement;
  const place = location.search.match(/[?&]destination=([a-z]+)/)?.[1];
  if (place || (location.pathname.startsWith("/vote") && location.search.includes("p="))) page.dataset.link = "";
  if (place) {
    document.head.append(Object.assign(document.createElement("link"), {
      rel: "preload", as: "image", fetchPriority: "high", imageSizes: ${JSON.stringify(SCENE_SIZES)}, imageSrcset: ${JSON.stringify(srcSet)}.replaceAll("PLACE", place),
    }));
  }
  try {
    const who = JSON.parse(localStorage.getItem("triptally-account"));
    page.style.setProperty("--initial", JSON.stringify([...who.name][0].toUpperCase()));
    page.dataset.account = "";
  } catch { /* nobody is */ }
  let tapped = 0;
  const timer = setInterval(() => {
    const opening = "link" in page.dataset;
    if (!opening && document.readyState === "complete") return clearInterval(timer);
    const latest = Math.max(tapped, ...performance.getEntriesByType("resource").map((file) => file.responseEnd));
    if (performance.now() - latest < 10_000) return;
    if (opening) page.dataset.link = "late";
    fetch("/icon.svg", { cache: "no-store" }).catch(() => {});
  }, 4_000);
  addEventListener("click", (e) => {
    if (!e.target.closest(".opening a")) return;
    page.dataset.link = "";
    tapped = performance.now();
  });
}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${sansMore.variable} h-full antialiased`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: FIRST + NOTE_EARLY_TAPS }} /></head>
      <body className="min-h-full flex flex-col">{children}<EarlyTaps /></body>
    </html>
  );
}
