// A page shows before its files are all here, and until then its buttons can't answer: a moment on good internet, seconds
// on a slow phone. So a tap in that time is noted down and its button fades in and out (globals.css). As soon as the page
// runs, EarlyTaps.tsx does it after all. Links and folded lists work without those files, so they're left alone.

/** Something tapped, moved or typed before the page ran. */
export type EarlyTap =
  /** tapped: what fades meanwhile, which is the button itself or the label around a choice. */
  | { control: HTMLButtonElement | HTMLInputElement; tapped: HTMLElement }
  /** A field and what it said then: by the time the page runs, it may have put its own value back. */
  | { control: HTMLInputElement; value: string };

declare global {
  interface Window {
    /** Everything noted so far, in order. From then on the page answers by itself. */
    takeEarlyTaps?: () => EarlyTap[];
  }
}

/** Runs before anything is drawn (app/layout.tsx). */
export const NOTE_EARLY_TAPS = `{
  const taps = [], kinds = ["click", "input"];
  const note = (e) => {
    const on = e.target.closest?.("button, label, input"), control = on?.control ?? on, tap = e.type === "click";
    if (tap ? !["button", "submit", "radio"].includes(control?.type) : control?.localName !== "input") return;
    e.stopImmediatePropagation();
    if (!tap) return taps.push({ control, value: control.value });
    e.preventDefault();
    on.dataset.early = "";
    taps.push({ control, tapped: on });
  };
  for (const kind of kinds) addEventListener(kind, note, true);
  window.takeEarlyTaps = () => {
    for (const kind of kinds) removeEventListener(kind, note, true);
    return taps.splice(0);
  };
}`;
