/** They asked their device for less movement. */
export const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** How the page scrolls to something. */
export const smoothly = () => (calm() ? "instant" as const : "smooth" as const);
