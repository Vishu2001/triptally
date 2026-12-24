import { tripRange } from "@/lib/dates";
import { joined } from "@/lib/format";
import type { PriceChange } from "@/lib/types";
import { DatesButton } from "./TravelDates";

// The slip about dates: when it's best to go, and once dates are picked, what they did to each price, so the new
// total is never a mystery.
export default function DateBanner({ start, days, best, changes }: { start: string | null; days: number; /** The place's best months. */ best: string; changes: PriceChange[] }) {
  const season = `Best time to go: ${joined(best)}`;
  return (
    <section aria-labelledby="dates" className="paper slip @container">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="min-w-0 flex-1 basis-60">
          <h2 id="dates" className="slip-title">{start ? tripRange(start, days) : season}</h2>
          <p className="mt-1 text-sm text-muted">{start ? season : "Fares and hotel rates change with your dates."}</p>
        </div>
        <DatesButton picked={start !== null} className="max-sm:w-full" />
      </div>
      {changes.length > 0 && (
        <ul aria-label="What your dates change" className="mt-3 grid gap-x-10 @lg:grid-cols-2">
          {changes.map((c) => (
            <li key={c.what} className="flex items-baseline justify-between gap-3 border-t border-line py-2 text-sm">
              <span className="min-w-0">
                <span className="font-medium">{c.what}</span>
                {c.reason && <span className="block text-muted first-letter:uppercase">{c.reason}</span>}
              </span>
              <span className={`font-semibold whitespace-nowrap ${c.percent > 0 ? "text-coral" : c.percent < 0 ? "text-leaf" : "text-muted"}`}>
                {c.percent > 0 ? `+${c.percent}%` : c.percent < 0 ? `−${-c.percent}%` : "Usual price"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
