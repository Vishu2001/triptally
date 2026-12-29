import type { Metadata } from "next";

import SignedIn from "@/components/SignedIn";

export const metadata: Metadata = { title: "Signing in to TripTally", robots: { index: false } };

/** Google sends everyone back to this page. No analytics here: its address comes with a code in it. */
export default function SignedInPage() {
  return <SignedIn />;
}
