import type { PriceChange } from "@/lib/types";

// With travel dates: what those dates did to each price, so the new total is never a mystery.
export default function PriceChanges({ changes }: { changes: PriceChange[] }) {
  if (changes.length === 0) return null;
  return (
    <section aria-label="What your dates change" className="paper slip slip-tucked">
      <h2 className="text-lg">What your dates change</h2>
      <ul className="mt-2 grid gap-x-8 gap-y-2 sm:grid-cols-2">
        {changes.map((c) => (
          <li key={c.what} className="flex items-baseline justify-between gap-3 border-t border-line pt-2 text-sm">
            <span className="min-w-0">
              <span className="font-semibold">{c.what}</span>
              {c.reason && <span className="block text-muted first-letter:uppercase">{c.reason}</span>}
            </span>
            <span className={`font-bold whitespace-nowrap ${c.percent > 0 ? "text-coral" : c.percent < 0 ? "text-leaf" : "text-muted"}`}>
              {c.percent > 0 ? `+${c.percent}%` : c.percent < 0 ? `−${-c.percent}%` : "Usual price"}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
