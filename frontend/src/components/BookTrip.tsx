import { track } from "@/lib/analytics";
import { bookingLinks } from "@/lib/booking";
import type { Plan, TravelOption } from "@/lib/types";
import Card from "./Card";
import Icon from "./Icon";
import Photo from "./Photo";

// "Book this trip": a full-width row like sharing below it, because both are something to do once
// the plan is settled. Each bookable part links to the site to book it on. Our figures are
// estimates, so it says plainly to check the live price.
export default function BookTrip({ plan, option }: { plan: Plan; option: TravelOption }) {
  const links = bookingLinks(plan, option);
  if (links.length === 0) return null;

  return (
    <Card id="book" title="Book this trip" subtitle="Our prices are estimates, so check the live price before you pay.">
      <ul className="flex flex-wrap gap-3">
        {links.map((l) => (
          <li key={l.url} className="flex-[1_1_17rem]">
            <a href={l.url} target="_blank" rel="noopener noreferrer" onClick={() => track("book_click", { site: l.site, place: plan.destination.name })} className="book-row">
              <Photo name={l.photo} className="size-12 @max-[18rem]:hidden" />
              <span className="min-w-0 flex-1">
                <span className="block leading-snug font-medium [overflow-wrap:anywhere]">{l.what}</span>
                <span className="text-sm text-muted">on {l.site}</span>
              </span>
              <span className="link-out text-base">Book<Icon name="out" className="-mr-1 size-4.5" /></span>
            </a>
          </li>
        ))}
      </ul>
    </Card>
  );
}
