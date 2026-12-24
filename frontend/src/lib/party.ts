import type { Group } from "./types";

export const hasChildren = (g: Group) => g.children + g.toddlers + g.infants > 0;

export const people = (n: number) => `${n} ${n === 1 ? "person" : "people"}`;

/** Whose price it is, said after it: "₹8,200 each". */
export const perWho = (g: Group) => (hasChildren(g) ? "per adult" : g.people === 1 ? "in total" : "each");

/** The same as the ticket's label. */
export const shareLabel = (g: Group) => (hasChildren(g) ? "Each adult" : g.people === 1 ? "Total cost" : "Your share");

/** "2 adults, 1 child, 1 infant", breaking lines only between them. */
export const party = (g: Group, and = ", ") =>
  ([
    [g.people - g.children - g.toddlers - g.infants, "adult", "adults"],
    [g.children, "child", "children"],
    [g.toddlers, "toddler", "toddlers"],
    [g.infants, "infant", "infants"],
  ] as const).filter(([n]) => n > 0).map(([n, one, many]) => `${n} ${n === 1 ? one : many}`).join(and);

/** What each age below adult pays, for the ones that are going. */
export const childShares = (g: Group, o: { perChild: number; perToddler: number; perInfant: number }) =>
  [
    { who: "child", ages: "5–11", count: g.children, amount: o.perChild },
    { who: "toddler", ages: "2–4", count: g.toddlers, amount: o.perToddler },
    { who: "infant", ages: "under 2", count: g.infants, amount: o.perInfant },
  ].filter((s) => s.count > 0);
