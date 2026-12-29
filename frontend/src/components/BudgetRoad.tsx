"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

import { BUDGETS } from "@/lib/budgetTrips";
import { inr } from "@/lib/format";

/** The amounts painted on the road. */
const MARKS = [2000, 5000, 10000, 20000, 50000];
const LAST = BUDGETS.length - 1;

/** How far along the road an amount is, from 0 to 1. */
function along(amount: number) {
  const next = BUDGETS.findIndex((b) => b >= amount), before = BUDGETS[next - 1];
  return next < 1 ? 0 : (next - 1 + (amount - before) / (BUDGETS[next] - before)) / LAST;
}

/** The dots hang under the road in rows, each in the first one with this much room for it. With every row full it moves a little to the right. */
function hang(places: number[], room: number, rows: number) {
  const last = Array<number>(rows).fill(-1);
  return places.map((place) => {
    const free = last.findIndex((before) => place - before >= room), row = free < 0 ? last.indexOf(Math.min(...last)) : free;
    last[row] = Math.max(place, last[row] + room);
    return { at: last[row], row };
  });
}

const spot = (at: number, more?: object) => ({ "--at": at, ...more }) as CSSProperties;

// How far the money goes: the budget is a scooter on a road, the one that was parked in the photo above. Every dot under the
// road is a place, right where the cheapest trip there begins to fit, and lit once the scooter has passed it. Scrolled
// away, the road stays at the top of the screen.
export default function BudgetRoad({ budget, prices, fits, children, onChange }: {
  budget: number;
  /** What the cheapest trip to each place costs. */
  prices: Record<string, number>;
  /** What the budget pays for, in a few words. */
  fits: string;
  children?: React.ReactNode;
  onChange: (budget: number) => void;
}) {
  const top = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);
  /** Until someone takes the scooter, it drives in by itself. */
  const [taken, setTaken] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setStuck(entry.boundingClientRect.top < 0));
    if (top.current) observer.observe(top.current);
    return () => observer.disconnect();
  }, []);

  const step = BUDGETS.indexOf(budget), at = step / LAST;
  const places = Object.entries(prices).filter(([, price]) => price <= BUDGETS[LAST]).sort((a, b) => a[1] - b[1]);
  const spots = places.map(([, price]) => along(price)), phone = hang(spots, 0.02, 5), laptop = hang(spots, 0.011, 3);
  return (
    <>
      <div ref={top} aria-hidden="true" />
      <div className="budget-bar" data-stuck={stuck}>
        <div className="budget-road" data-taken={taken} style={spot(at)}>
          <div aria-hidden="true" className="budget-lane">{MARKS.map((mark) => <span key={mark} style={spot(along(mark))}>{inr(mark)}</span>)}</div>
          <div aria-hidden="true" className="budget-places">
            {places.map(([place, price], i) => <i key={place} data-lit={price <= budget} style={spot(phone[i].at, { "--row": phone[i].row, "--at-wide": laptop[i].at, "--row-wide": laptop[i].row })} />)}
          </div>
          {/* A plain file at its own size: too small for the photo loader to be of use. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/scooter.webp" alt="" width={288} height={234} draggable={false} className="budget-scooter" />
          <p aria-hidden="true" className="budget-tag" data-left={at > 0.5}><b>{inr(budget)}</b> {fits}</p>
          <input type="range" min={0} max={LAST} step={1} value={step} aria-label="Budget for each person" aria-valuetext={`${inr(budget)} each`}
            onChange={(e) => { setTaken(true); onChange(BUDGETS[Number(e.target.value)]); }} />
        </div>
        {children}
      </div>
    </>
  );
}
