// A row of choices that slides sideways on a phone: brings the one that's picked to its middle.
// Unlike scrollIntoView it never moves the page, which can be further down after going back to it.
export function slideToPicked(row: HTMLElement | null, picked = "[aria-current=true]") {
  const chip = row?.querySelector(picked);
  if (!row || !chip) return;
  const all = row.getBoundingClientRect(), one = chip.getBoundingClientRect();
  row.scrollBy({ left: one.left + one.width / 2 - all.left - all.width / 2 });
}
