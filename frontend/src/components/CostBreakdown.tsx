"use client";

import { useRef } from "react";

import { track } from "@/lib/analytics";
import { linkFor } from "@/lib/booking";
import { inr, plainDetail } from "@/lib/format";
import { childShares, hasChildren, people } from "@/lib/party";
import type { CostLine, Plan, TravelOption } from "@/lib/types";
import { useSeen } from "@/lib/useSeen";
import Icon, { type IconName } from "./Icon";
import { Headcount } from "./Tally";

const GROUP_ICONS: Record<string, IconName> = {
  Stay: "hotel",
  Food: "utensils",
  "Local travel": "pin",
  Sightseeing: "camera",
  Buffer: "reserve",
};

// The trip's bill: one line per kind of cost, biggest first, then the total and what it comes to for each person. Tap a
// line for what's behind it (which cab, how many nights...).
export default function CostBreakdown({ plan, option }: { plan: Plan; option: TravelOption }) {
  const split = useRef<HTMLDivElement>(null);
  const seen = useSeen(split, 0.6);
  const groups = new Map<string, CostLine[]>();
  for (const line of option.lines) groups.set(line.group, [...(groups.get(line.group) ?? []), line]);
  const totals = [...groups]
    .map(([group, lines]) => ({ group, lines, sum: lines.reduce((s, l) => s + l.amount, 0) }))
    .sort((a, b) => b.sum - a.sum);

  const iconOf = (group: string) =>
    group === "Getting there & back" ? option.mode : GROUP_ICONS[group] ?? "money";
  const family = hasChildren(plan);
  const shares = family
    ? [{ who: "Each adult", amount: option.perPerson }, ...childShares(plan, option).map((s) => ({ who: `Each ${s.who}, ${s.ages}`, amount: s.amount }))]
    : [{ who: plan.people === 1 ? "Total for one" : `Split ${plan.people} ways`, amount: option.perPerson }];

  return (
    <section aria-labelledby="costs" className="paper bill @container">
      <h2 id="costs" className="section-title">Where your money goes</h2>
      <p className="mt-1.5 text-muted">Tap a cost to see what&rsquo;s in it.</p>
      <div className="mt-3 grid items-start @2xl:grid-cols-2 @2xl:gap-x-10">
        {totals.map((t) => (
          <details key={t.group} className="group border-t border-line">
            <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 py-2.5 [&::-webkit-details-marker]:hidden">
              <Icon name={iconOf(t.group)} className="size-5 text-hero-accent" />
              <span className="min-w-0 flex-1 leading-snug font-medium">{t.group}</span>
              <span className="font-medium whitespace-nowrap">{inr(t.sum)}</span>
              <Icon name="next" className="-mr-0.75 size-4 rotate-90 text-muted transition group-open:-rotate-90" />
            </summary>
            <ul className="pb-3 sm:pl-8">
              {t.lines.map((l) => {
                const book = linkFor(l, plan, option);
                return (
                  <li key={l.label} className="py-2 pr-7 text-sm">
                    <p className="flex justify-between gap-4">
                      <span className="min-w-0 font-medium">{l.label}</span>
                      <span className="font-medium whitespace-nowrap">{inr(l.amount)}</span>
                    </p>
                    <p className="mt-0.5 leading-snug text-muted">{plainDetail(l.detail)}</p>
                    {book && (
                      <a href={book.url} target="_blank" rel="noopener noreferrer" onClick={() => track("book_click", { site: book.site, place: plan.destination.name })} className="link-out tap">
                        Book on {book.site}<Icon name="out" className="size-4" />
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>
          </details>
        ))}
      </div>
      <div ref={split} className="bill-total">
        {plan.people > 1 && <p className="bill-sum"><span>Total for {people(plan.people)}</span><b>{inr(option.total)}</b></p>}
        <div className="bill-split">
          {/* Its place is kept until it's seen, and then it's drawn. */}
          <Headcount key={String(seen)} people={plan.people} className={`text-ink ${plan.people < 5 ? "-ml-1" : ""} ${seen ? "" : "invisible"}`} />
          <div>
            {shares.map((s) => <p key={s.who} className="bill-sum"><span>{s.who}</span><b>{inr(s.amount)}{!family && plan.people > 1 && <small> each</small>}</b></p>)}
          </div>
        </div>
      </div>
    </section>
  );
}
