import { useState } from "react";

import { inr } from "@/lib/format";
import { lengthOf } from "@/lib/lettering";
import { BY } from "@/lib/modes";
import { halves, planLink } from "@/lib/tripCosts";
import type { TripCost, WayThere } from "@/lib/types";
import { TRIP_CITIES } from "@/lib/weekendCities.mjs";
import Icon from "./Icon";

/** A city as it's in a link to its line: "#from-delhi". */
export const lineOf = (city: string) => `from-${city === "central" ? "delhi" : city}`;

// The prices from each big city, on the kind of sign that stands over a highway. The nearest cities come first, as they're
// the cheapest. A laptop shows them all side by side; a phone shows half, and a button that names who's behind it.
export default function PriceSign({ cost }: { cost: TripCost }) {
  const { destination, name, nights, people, from } = cost;
  const [all, setAll] = useState(false);
  const half = Math.ceil(from.length / 2);
  const rest = from.slice(half);
  const heading = `${nights} nights in ${name}`;
  const known = TRIP_CITIES.filter(([key]) => rest.some((row) => row.city === key)).slice(0, 2).map(([, city]) => city);
  return (
    <section aria-labelledby="prices" className="road-sign">
      <div className="road-sign-face">
        <header className="road-sign-head">
          <h2 id="prices" style={{ "--fit": lengthOf(heading) + heading.length * 0.045 } as React.CSSProperties}>
            <svg viewBox="0 0 32 40" aria-hidden="true"><path d="M16 1 31 18H21.5V39h-11V18H1Z" /></svg>
            {heading}
          </h2>
          <p>What each of {people} friends pays, door to door: travel, <span className="whitespace-nowrap">3-star</span> hotel, food and sightseeing.</p>
          <a href={`/?destination=${destination}`} className="road-sign-plate max-lg:hidden">Another city or town</a>
        </header>
        <div className="road-sign-halves" data-all={all}>
          <Rows cost={cost} rows={from.slice(0, half)} />
          <Rows cost={cost} rows={rest} />
        </div>
        <div className="road-sign-foot">
          {!all && rest.length > 2 && (
            <button type="button" onClick={() => setAll(true)}>Show {known.join(", ")} and {rest.length - known.length} more<Icon name="next" className="size-4 rotate-90" /></button>
          )}
          <a href={`/?destination=${destination}`}>Another city or town</a>
        </div>
      </div>
    </section>
  );
}

function Rows({ cost, rows }: { cost: TripCost; rows: TripCost["from"] }) {
  const land = cost.from.some((row) => row.land), flight = cost.from.some((row) => row.flight);
  return (
    <table>
      <thead>
        <tr><th scope="col">From</th>{land && <th scope="col">By road or rail</th>}{flight && <th scope="col">By flight</th>}</tr>
      </thead>
      <tbody>
        {rows.map((row) => {
          const saves = row.land && (!row.flight || row.land.perPerson <= row.flight.perPerson);
          return (
            <tr key={row.city} id={lineOf(row.city)}>
              <th scope="row">{row.name}</th>
              {land && <Price way={row.land} none="No way by road or rail" cheaper={!!saves} href={row.land && planLink(cost.destination, row.city, row.land)} />}
              {flight && <Price way={row.flight} none="No flight" cheaper={!saves} href={row.flight && planLink(cost.destination, row.city, row.flight)} />}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

/** One price, which opens its plan. The cheaper one of a line stands out. */
function Price({ way, none, cheaper, href }: { way: WayThere | null; none: string; cheaper: boolean; href: string | null }) {
  if (!way || !href) return <td><span aria-hidden="true">–</span><span className="sr-only">{none}</span></td>;
  return (
    <td>
      <a href={href} data-cheaper={cheaper}>
        <b>{inr(way.perPerson)}</b>
        <span><Icon name={way.mode} className="size-4" /><span className="sr-only">{BY[way.mode]}, </span><span className="self-baseline">{halves(way.hoursOneWay)} h</span></span>
      </a>
    </td>
  );
}
