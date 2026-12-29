import Link from "next/link";

const PAGES = [
  ["/trips", "Trips from your city"], ["/budget-trips", "Trips by budget"], ["/vote", "Vote with friends"], ["/long-weekends-2027", "Long weekends 2027"],
  ["/credits", "Photo credits"], ["/privacy", "Privacy"],
];

/** The foot of every page. here: the page it's on, which needs no link to itself. */
export default function Footer({ here }: { here?: string }) {
  return (
    <footer className="mx-auto flex w-full max-w-[1480px] flex-wrap justify-between gap-x-8 gap-y-2 px-5 py-8 text-sm text-muted lg:px-10">
      <nav aria-label="More pages" className="flex flex-wrap gap-x-6 gap-y-2">
        {PAGES.filter(([page]) => page !== here).map(([page, name]) => (
          <Link key={page} href={page} prefetch={false} className="underline underline-offset-2 hover:text-ink">{name}</Link>
        ))}
      </nav>
      <span>
        Prices are planning estimates, not live fares. Towns and distances ©{" "}
        <a href="https://www.openstreetmap.org/copyright" className="underline underline-offset-2 hover:text-ink">OpenStreetMap</a> contributors.
      </span>
    </footer>
  );
}
