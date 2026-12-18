import { track } from "@/lib/analytics";
import { bookingLinks } from "@/lib/booking";
import type { Plan, TravelOption } from "@/lib/types";
import Photo from "./Photo";

// "Book this trip": a full-width row like sharing below it, because both are something to do once
// the plan is settled. Each bookable part links to the site to book it on. Our figures are
// estimates, so it says plainly to check the live price.
export default function BookTrip({ plan, option }: { plan: Plan; option: TravelOption }) {
  const links = bookingLinks(plan, option);
  if (links.length === 0) return null;

  return (
    <section aria-labelledby="book" className="rounded-3xl border border-line panel p-6 sm:p-7">
      <h2 id="book" className="text-2xl">Book this trip</h2>
      <p className="mt-1 text-muted">Our prices are estimates, so check the live price before you pay.</p>
      <ul className="mt-5 grid gap-3 md:auto-cols-fr md:grid-flow-col">
        {links.map((l) => (
          <li key={l.url}>
            <a href={l.url} target="_blank" rel="noopener noreferrer" onClick={() => track("book_click", { site: l.site, place: plan.destination.name })}
              className="flex h-full items-center gap-3 rounded-2xl bg-field px-4 py-3.5 transition hover:bg-white/15">
              <Photo name={l.photo} className="size-11" />
              <span className="min-w-0 flex-1">
                <span className="block leading-snug font-semibold [overflow-wrap:anywhere]">{l.what}</span>
                <span className="text-sm text-muted">on {l.site}</span>
              </span>
              <span className="font-semibold whitespace-nowrap text-hero-accent">Book ↗</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
