import { useSyncExternalStore } from "react";

import { HOST } from "./site";

// Microsoft Clarity (recordings of how the site is used) and Google Analytics (how many people plan,
// share and book, and where they came from). Both only load after a visitor says yes, and only on
// the real site, so local runs and test builds are never counted.

const CLARITY_ID = "zud2o61a63";
const GOOGLE_ID = "G-YRGNBL6VCZ";
const KEY = "triptally-analytics";

type Choice = "yes" | "no";
type Clarity = { (...args: unknown[]): void; q?: unknown[][] };
declare global {
  interface Window { clarity?: Clarity; dataLayer?: unknown[] }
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
  if (choice === "no" && (window.clarity || window.dataLayer)) {
    // Already running: stop Google (it would write its cookies again on the way out), remove the
    // cookies, and load the page again without either.
    Object.assign(window, { [`ga-disable-${GOOGLE_ID}`]: true });
    for (const name of ["_clck", "_clsk", "_ga", GOOGLE_ID.replace("G-", "_ga_")]) {
      for (const domain of ["", `; domain=.${HOST}`]) document.cookie = `${name}=; max-age=0; path=/${domain}`;
    }
    window.location.reload();
    return;
  }
  listeners.forEach((listener) => listener());
}

export function startAnalytics() {
  if (window.location.hostname !== HOST) return;
  startClarity();
  startGoogle();
}

function load(src: string) {
  const script = document.createElement("script");
  script.async = true;
  script.src = src;
  document.head.append(script);
}

function startClarity() {
  if (window.clarity) return;
  // Calls wait in this queue until the script has loaded.
  const queue: Clarity = (...args) => { (queue.q ??= []).push(args); };
  window.clarity = queue;
  queue("consentv2", { ad_Storage: "denied", analytics_Storage: "granted" });
  load(`https://www.clarity.ms/tag/${CLARITY_ID}`);
}

/** Google's queue. Its script only understands the `arguments` object, not an array. */
const gtag: (...args: unknown[]) => void = function () {
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer?.push(arguments);
};

/** The page's address without the trip in it: that can hold places the visitor typed. Campaign tags stay. */
function pageAddress() {
  const { origin, pathname, search } = window.location;
  const campaign = new URLSearchParams([...new URLSearchParams(search)].filter(([key]) => key.startsWith("utm_")));
  return `${origin}${pathname}${campaign.size ? `?${campaign}` : ""}`;
}

function startGoogle() {
  if (window.dataLayer) return gtag("set", { page_location: pageAddress() }); // already running, and another page has opened
  window.dataLayer = [];
  gtag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "granted" });
  // Before "js", which already sends the page view: set any later, Google gets the full address.
  gtag("set", {
    page_location: pageAddress(),
    page_referrer: document.referrer.split("?")[0],
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  gtag("js", new Date());
  gtag("config", GOOGLE_ID);
  load(`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ID}`);
}

/** The steps we count. Nothing happens unless the visitor said yes. Never pass anything they typed. */
type Step = "plan_trip" | "open_plan_link" | "share" | "book_click" | "food_view" | "food_tap" | "weekend_trip" | "budget_trip" | "new_vote" | "vote";

export function track(step: Step, details: Record<string, string | number>) {
  gtag("event", step, details);
}
