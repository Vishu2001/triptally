"use client";

import { useEffect } from "react";

import type { EarlyTap } from "@/lib/earlyTaps";

const inSight = (el: HTMLElement) => {
  const { top, bottom } = el.getBoundingClientRect();
  return bottom > 0 && top < window.innerHeight;
};

/** React only notices a field that differs from what it last saw in it. So it sees its own value first, and then theirs. */
function changeAgain(field: HTMLInputElement, theirs: string) {
  field.value = field.defaultValue;
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(field, theirs); // React doesn't see this one
  field.dispatchEvent(new Event("input", { bubbles: true }));
}

/** An impatient second tap would land on what the first one just opened. Nobody has read that yet, so it doesn't count. */
function guardWindows() {
  const stop = (e: Event) => {
    if (!(e.target instanceof Element) || !e.target.closest("dialog")) return;
    e.preventDefault();
    e.stopImmediatePropagation();
  };
  window.addEventListener("click", stop, true);
  setTimeout(() => window.removeEventListener("click", stop, true), 400);
}

async function catchUp(taps: EarlyTap[]) {
  for (const [i, tap] of taps.entries()) {
    const { control } = tap, later = taps.slice(i + 1);
    // One by one, so each finds the page the way the last one left it. The planner has to put the last trip in its form first.
    do await new Promise((next) => setTimeout(next, 30)); while (control.closest("[data-filling]"));
    if ("tapped" in tap) delete tap.tapped.dataset.early;
    // Tapped again because nothing seemed to happen: once is enough. On a − or + each tap counts.
    if (!("each" in control.dataset) && later.some((next) => next.control === control)) continue;
    // What opens over the page only does so while they're still waiting for it.
    if (control.hasAttribute("aria-haspopup") && (later.length > 0 || !inSight(control) || document.querySelector("dialog[open]"))) continue;
    if ("value" in tap) {
      changeAgain(tap.control, tap.value);
    } else {
      control.click();
      guardWindows();
    }
  }
}

/** Does what was tapped before the page ran (lib/earlyTaps.ts). It's the last thing in the page, so all the rest is ready by then. */
export default function EarlyTaps() {
  useEffect(() => { catchUp(window.takeEarlyTaps?.() ?? []); }, []);
  return null;
}
