import type { Metadata } from "next";
import { Barlow_Condensed, Onest } from "next/font/google";
import "./globals.css";

// Onest does everything: headline, headings, body and prices.
const body = Onest({ variable: "--nf-body", subsets: ["latin"], weight: "variable" });
// Station codes and the pass's header strip only: a condensed sans like real airport signage and tickets.
const label = Barlow_Condensed({ variable: "--nf-label", subsets: ["latin"], weight: ["600", "700"] });

export const metadata: Metadata = {
  title: "TripTally · Know your trip's real cost before you pack",
  description:
    "Plan a trip from Delhi NCR and see every rupee, door to door: tickets, cabs, stays and food, split per person for your travel group.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${body.variable} ${label.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
