// Calendar dates as "2026-12-20" strings, the way <input type="date"> and the API write them.

const pad = (n: number) => String(n).padStart(2, "0");
const toIso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const toDate = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
};

/** iso plus some days. */
export function addDays(iso: string, days: number) {
  const d = toDate(iso);
  d.setDate(d.getDate() + days);
  return toIso(d);
}

/** Whole days from one date to another. Rounded, so a clock change can't lose a day. */
export const daysBetween = (from: string, to: string) =>
  Math.round((toDate(to).getTime() - toDate(from).getTime()) / 86_400_000);

/** Start dates the API accepts: today to a year from now (364 days keeps clear of leap years). */
export function plannableDays() {
  const today = toIso(new Date());
  return { min: today, max: addDays(today, 364) };
}

/** A real date inside that range. ISO dates sort as text, so comparing strings is enough. */
export function isPlannable(iso: string) {
  const { min, max } = plannableDays();
  return /^\d{4}-\d{2}-\d{2}$/.test(iso) && toIso(toDate(iso)) === iso && iso >= min && iso <= max;
}

/** "Sun, 20 Dec – Thu, 24 Dec 2026" */
export function tripRange(start: string, days: number) {
  const day = { weekday: "short", day: "numeric", month: "short" } as const;
  return `${toDate(start).toLocaleDateString("en-IN", day)} – ${toDate(addDays(start, days - 1)).toLocaleDateString("en-IN", { ...day, year: "numeric" })}`;
}
