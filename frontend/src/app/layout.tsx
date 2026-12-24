import type { Metadata } from "next";
import { Fustat } from "next/font/google";
import { getImageProps } from "next/image";

import { SCENE_SIZES } from "@/components/photos";
import "./globals.css";

// One typeface for everything: large letters in a medium weight, close together (--strong and --tight in globals.css).
const sans = Fustat({ variable: "--sans", subsets: ["latin"] });

const title = "TripTally: know your trip's real cost before you pack";
const description =
  "Plan a trip from any town in India and see every rupee, door to door: tickets, cabs, stays and food, split per person for your travel group.";

// The preview WhatsApp and others show with a link. Its picture is opengraph-image.jpg, next to this file.
export const metadata: Metadata = {
  metadataBase: new URL("https://trip-tally.pages.dev"),   // previews need full addresses
  title,
  description,
  openGraph: { type: "website", siteName: "TripTally", locale: "en_IN", title, description },
  twitter: { card: "summary_large_image" },
};

const { srcSet } = getImageProps({ src: "/scenes/PLACE.jpg", alt: "", fill: true, sizes: SCENE_SIZES }).props;

/**
 * Runs before anything is drawn. A shared link opens a trip, so the start page mustn't show first (Planner.tsx, globals.css),
 * and the trip's own photo (DestinationPhoto.tsx) is fetched right away.
 */
const FROM_LINK = `{
  const place = location.search.match(/[?&]destination=([a-z]+)/)?.[1];
  if (place) {
    document.documentElement.dataset.link = "";
    document.head.append(Object.assign(document.createElement("link"), {
      rel: "preload", as: "image", fetchPriority: "high", imageSizes: ${JSON.stringify(SCENE_SIZES)}, imageSrcset: ${JSON.stringify(srcSet)}.replaceAll("PLACE", place),
    }));
  }
}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} h-full antialiased`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: FROM_LINK }} /></head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
