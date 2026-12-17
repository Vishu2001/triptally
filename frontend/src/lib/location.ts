// Asks the browser for the traveller's position. Coordinates go to our API for one calculation
// and are never stored or put in a share link.

export type Located = { lat: number; lng: number };

export function locate(): Promise<Located> {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) {
      reject(new Error("Your browser can't share location. Choose your city or town instead."));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
      (err) =>
        reject(new Error(err.code === err.PERMISSION_DENIED
          ? "Location access was blocked. Choose your city or town instead."
          : "Couldn't find you. Choose your city or town instead.")),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 5 * 60 * 1000 },
    );
  });
}
