// Asks the browser for the traveller's position. Coordinates go to our API for one calculation
// and are never stored or put in a share link.

/** within: how far off it can be, in metres. */
export type Located = { lat: number; lng: number; within: number };

/** Close enough to tell one neighbourhood from the next: there's nothing to wait for. */
const SHARP_M = 50;
/** The first answer is often a rough one: satellites and the Wi-Fi around follow within seconds. A fair one gets less time to improve. */
const FAIR_M = 300, FAIR_WAIT = 2500, ROUGH_WAIT = 7000;

export function locate(): Promise<Located> {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) {
      reject(new Error("Your browser can't share location. Choose your city or town instead."));
      return;
    }
    const finder = navigator.geolocation;
    let best: Located | undefined, timer: number | undefined;
    const stop = () => { finder.clearWatch(watch); window.clearTimeout(timer); };
    const failed = (err: GeolocationPositionError) =>
      reject(new Error(err.code === err.PERMISSION_DENIED
        ? "Location access was blocked. Choose your city or town instead."
        : "Couldn't find you. Choose your city or town instead."));
    const watch = finder.watchPosition(
      ({ coords }) => {
        const now = { lat: coords.latitude, lng: coords.longitude, within: Math.round(coords.accuracy) };
        const first = !best;
        if (!best || now.within < best.within) best = now;
        const enough = () => { stop(); resolve(best!); };
        if (best.within <= SHARP_M) enough();
        else if (first) timer = window.setTimeout(enough, best.within <= FAIR_M ? FAIR_WAIT : ROUGH_WAIT);
      },
      (err) => {
        if (best) return; // it was found already, and only couldn't get any better
        stop();
        if (err.code === err.PERMISSION_DENIED) return failed(err);
        // No satellites, no Wi-Fi: a rough position is better than none.
        finder.getCurrentPosition(
          ({ coords }) => resolve({ lat: coords.latitude, lng: coords.longitude, within: Math.round(coords.accuracy) }),
          failed, { enableHighAccuracy: false, timeout: 8000, maximumAge: 5 * 60 * 1000 },
        );
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 30 * 1000 },
    );
  });
}
