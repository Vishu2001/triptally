import { track } from "@/lib/analytics";
import { linkFor } from "@/lib/booking";
import { inr } from "@/lib/format";
import { hasChildren, party } from "@/lib/party";
import type { CostLine, Plan, TravelOption } from "@/lib/types";
import Icon, { type IconName } from "./Icon";

const GROUP_ICONS: Record<string, IconName> = {
  Stay: "hotel",
  Food: "utensils",
  "Local travel": "pin",
  Sightseeing: "camera",
  Buffer: "reserve",
};

// The trip's bill: one line per kind of cost, biggest first, the total at the top. Tap a
// line for what's behind it (which cab, how many nights...).
export default function CostBreakdown({ plan, option }: { plan: Plan; option: TravelOption }) {
  const groups = new Map<string, CostLine[]>();
  for (const line of option.lines) groups.set(line.group, [...(groups.get(line.group) ?? []), line]);
  const totals = [...groups]
    .map(([group, lines]) => ({ group, lines, sum: lines.reduce((s, l) => s + l.amount, 0) }))
    .sort((a, b) => b.sum - a.sum);

  const iconOf = (group: string) =>
    group === "Getting there & back" ? option.mode : GROUP_ICONS[group] ?? "money";

  return (
    <section aria-labelledby="costs" className="paper bill">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 id="costs" className="text-2xl">Where your money goes</h2>
          <p className="mt-0.5 text-sm text-muted">Tap a cost to see what&rsquo;s in it.</p>
        </div>
        <p className="shrink-0 text-right">
          <span className="block text-2xl leading-8 font-semibold tracking-tight">{inr(option.total)}</span>
          <span className="block text-sm text-muted">for {hasChildren(plan) ? party(plan) : plan.people === 1 ? "1 person" : `${plan.people} people`}</span>
        </p>
      </div>
      <div className="mt-2 grid items-start sm:grid-cols-2 sm:gap-x-10">
        {totals.map((t) => (
          <details key={t.group} className="group border-b border-dashed border-ink/25">
            <summary className="flex cursor-pointer list-none items-center gap-3 py-2 [&::-webkit-details-marker]:hidden">
              <Icon name={iconOf(t.group)} className="size-5 text-hero-accent" />
              <span className="min-w-0 flex-1 leading-snug font-medium">{t.group}</span>
              <span className="font-semibold whitespace-nowrap tabular-nums">{inr(t.sum)}</span>
              <span className="text-muted transition group-open:rotate-180" aria-hidden>▾</span>
            </summary>
            <ul className="pb-3 sm:pl-9">
              {t.lines.map((l) => {
                const book = linkFor(l, plan, option);
                return (
                  <li key={l.label} className="flex justify-between gap-3 py-2 sm:pr-6 text-sm">
                    <span className="min-w-0">
                      {l.label}
                      <small className="mt-1 block text-[0.8125rem] leading-relaxed text-muted">{l.detail}</small>
                      {book && (
                        <a href={book.url} target="_blank" rel="noopener noreferrer" onClick={() => track("book_click", { site: book.site, place: plan.destination.name })}
                          className="mt-0.5 inline-block text-xs font-semibold text-hero-accent hover:underline">
                          Book on {book.site} ↗
                        </a>
                      )}
                    </span>
                    <span className="font-semibold whitespace-nowrap">{inr(l.amount)}</span>
                  </li>
                );
              })}
            </ul>
          </details>
        ))}
      </div>
    </section>
  );
}
