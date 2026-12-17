import type { Metadata } from "next";
import { Barlow_Condensed, Onest } from "next/font/google";
import "./globals.css";

// Onest does everything: headline, headings, body and prices.
const body = Onest({ variable: "--nf-body", subsets: ["latin"], weight: "variable" });
// Station codes and the pass's header strip only: a condensed sans like real airport signage and tickets.
const label = Barlow_Condensed({ variable: "--nf-label", subsets: ["latin"], weight: ["600", "700"] });

const title = "TripTally · Know your trip's real cost before you pack";
const description =
  "Plan a trip from Delhi NCR or 36 more cities and see every rupee, door to door: tickets, cabs, stays and food, split per person for your travel group.";

// The preview WhatsApp and others show with a link. Its picture is opengraph-image.jpg, next to this file.
export const metadata: Metadata = {
  metadataBase: new URL("https://trip-tally.pages.dev"),   // previews need full addresses
  title,
  description,
  openGraph: { type: "website", siteName: "TripTally", locale: "en_IN", title, description },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${body.variable} ${label.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
