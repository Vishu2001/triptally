import { useSyncExternalStore } from "react";

// Microsoft Clarity: recordings of how the site is used. It only loads after a visitor says yes,
// and only on the real site, so local runs and test builds are never recorded.

const CLARITY_ID = "zud2o61a63";
const LIVE_HOST = "trip-tally.pages.dev";
const KEY = "triptally-analytics";

type Choice = "yes" | "no";
type Clarity = { (...args: unknown[]): void; q?: unknown[][] };
declare global {
  interface Window { clarity?: Clarity }
}

const listeners = new Set<() => void>();
/** For browsers that don't let the site store anything: the choice then lasts until the page closes. */
let unsaved: Choice | null = null;

function saved(): Choice | null {
  try {
    const value = localStorage.getItem(KEY);
    return value === "yes" || value === "no" ? value : unsaved;
  } catch {
    return unsaved;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener); // chosen in another tab
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** The visitor's answer: null when not asked yet, undefined while the page is still loading. */
export const useChoice = () => useSyncExternalStore<Choice | null | undefined>(subscribe, saved, () => undefined);

export function choose(choice: Choice) {
  unsaved = choice;
  try {
    localStorage.setItem(KEY, choice);
  } catch { /* kept in `unsaved` */ }
  if (choice === "no" && window.clarity) {
    // Already recording: remove its cookies, and load the page again without it.
    for (const name of ["_clck", "_clsk"]) {
      for (const domain of ["", `; domain=.${LIVE_HOST}`]) document.cookie = `${name}=; max-age=0; path=/${domain}`;
    }
    window.location.reload();
    return;
  }
  listeners.forEach((listener) => listener());
}

export function startClarity() {
  if (window.clarity || window.location.hostname !== LIVE_HOST) return;
  // Calls wait in this queue until the script has loaded.
  const queue: Clarity = (...args) => { (queue.q ??= []).push(args); };
  window.clarity = queue;
  queue("consentv2", { ad_Storage: "denied", analytics_Storage: "granted" });
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.clarity.ms/tag/${CLARITY_ID}`;
  document.head.append(script);
}
