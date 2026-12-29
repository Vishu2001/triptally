// A row of choices that slides sideways on a phone: brings the one that's picked to its middle.
// Unlike scrollIntoView it never moves the page, which can be further down after going back to it.
export function slideToPicked(row: HTMLElement | null, picked = "[aria-current=true]") {
  const chip = row?.querySelector(picked);
  if (!row || !chip) return;
  const all = row.getBoundingClientRect(), one = chip.getBoundingClientRect(), left = row.scrollLeft + one.left - all.left;
  // In view from the start, with a bit of the next one: then the start is the best place, where the row's label is.
  row.scrollTo({ left: left + one.width + 48 <= all.width ? 0 : left + (one.width - all.width) / 2 });
}
