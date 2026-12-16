// Keeps an element at the same spot on screen while the page around it changes.
// Tapping a travel option recalculates the plan: notes and tips above the cards come and go,
// which would slide the tapped card away from under your finger. This scrolls to make up for it
// until the page settles, and stops at once if you scroll yourself.
export function holdInPlace(selector: string, ms = 4000) {
  const start = document.querySelector(selector);
  if (!start) return;
  const top = start.getBoundingClientRect().top;
  const until = performance.now() + ms;
  let stopped = false;
  const stop = () => {
    stopped = true;
    for (const e of ["wheel", "touchstart", "keydown"]) window.removeEventListener(e, stop);
  };
  for (const e of ["wheel", "touchstart", "keydown"]) window.addEventListener(e, stop, { passive: true });
  const tick = () => {
    if (stopped) return;
    if (performance.now() > until) return stop();
    const el = document.querySelector(selector);
    if (el) {
      const drift = el.getBoundingClientRect().top - top;
      if (Math.abs(drift) > 1) window.scrollBy({ top: drift, behavior: "instant" });
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
