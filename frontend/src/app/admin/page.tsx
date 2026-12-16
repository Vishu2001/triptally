import type { Metadata } from "next";

import AdminPrices from "@/components/admin/AdminPrices";

// The owner's price editor. Kept out of search results; the API refuses it without the admin token.
export const metadata: Metadata = {
  title: "Prices · TripTally admin",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminPrices />;
}
