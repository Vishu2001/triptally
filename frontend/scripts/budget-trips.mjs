// Saves every sensible trip from each big city, with its price in every style, in public/budgets/<city>.json. The pages
// "Where can we go for ₹5,000?" (app/budget-trips) are built from them, and show them at once, also while the API is down.
// In the browser they then ask it for the latest prices. Runs before every build; a missing API never fails the build.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { setTimeout as pause } from "node:timers/promises";

import { TRIP_CITIES, WEEKEND_PEOPLE } from "../src/lib/weekendCities.mjs";

const api = process.env.NEXT_PUBLIC_API_URL;
const to = "public/budgets";
/** Without its prices a page has little to say, so an API that's just starting again gets two minutes. */
const patience = Date.now() + 120_000;

async function ask(city) {
  try {
    const res = await fetch(`${api}/api/budget-trips`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...(city === "central" ? { zone: city } : { city }), people: WEEKEND_PEOPLE }),
      signal: AbortSignal.timeout(30_000),
    });
    if (!res.ok) throw new Error(`the API answered ${res.status} for ${city}`);
    return await res.json();
  } catch (e) {
    if (Date.now() > patience) throw e;
    await pause(10_000);
    return ask(city);
  }
}

if (!api) {
  console.log("budget trips: NEXT_PUBLIC_API_URL isn't set, so nothing is saved. The pages ask the API.");
} else {
  try {
    // One at a time: the server is small.
    const files = {};
    for (const [city] of TRIP_CITIES) files[city] = await ask(city);
    // All or nothing, so the files always belong together.
    rmSync(to, { recursive: true, force: true });
    mkdirSync(to, { recursive: true });
    for (const [city, file] of Object.entries(files)) writeFileSync(`${to}/${city}.json`, JSON.stringify(file));
    console.log(`budget trips: saved ${Object.keys(files).length} files in ${to}`);
  } catch (e) {
    console.warn(`budget trips: couldn't save them (${e.message}). The pages ask the API.`);
  }
}
