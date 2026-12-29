import type { Metadata } from "next";
import { Fustat } from "next/font/google";
import { getImageProps } from "next/image";

import { SCENE_SIZES } from "@/components/photos";
import { SITE } from "@/lib/site";
import "./globals.css";

// One typeface for everything: large letters in a medium weight, close together (--strong and --tight in globals.css).
const sans = Fustat({ variable: "--sans", subsets: ["latin"] });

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
    <html lang="en" className={`${sans.variable} h-full antialiased`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: FIRST }} /></head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
