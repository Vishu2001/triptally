// Saves what a trip to each place costs, in public/trip-costs/: <place>.json, which the place's page is built from
// (app/trips/[place]), and from-<city>.json, every place from one big city, for the page with all of them (app/trips).
// In the browser both then ask the API for the latest prices. Runs before every build; a missing API never fails the build.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { setTimeout as pause } from "node:timers/promises";

import { TRIP_CITIES } from "../src/lib/weekendCities.mjs";

const api = process.env.NEXT_PUBLIC_API_URL;
const to = "public/trip-costs";
/** Without its prices a page has little to say, so an API that's just starting again gets two minutes. */
const patience = Date.now() + 120_000;

async function ask(path) {
  try {
    const res = await fetch(api + path, { signal: AbortSignal.timeout(30_000) });
    if (!res.ok) throw new Error(`the API answered ${res.status} for ${path}`);
    return await res.json();
  } catch (e) {
    if (Date.now() > patience) throw e;
    await pause(10_000);
    return ask(path);
  }
}

if (!api) {
  console.log("trip costs: NEXT_PUBLIC_API_URL isn't set, so nothing is saved. The pages ask the API.");
} else {
  try {
    // One at a time: the server is small.
    const files = {};
    for (const [city] of TRIP_CITIES) files[`from-${city}`] = await ask(`/api/trip-costs?city=${city}`);
    for (const { destination } of files["from-central"].places) files[destination] = await ask(`/api/trip-costs/${destination}`);
    // All or nothing, so the files always belong together.
    rmSync(to, { recursive: true, force: true });
    mkdirSync(to, { recursive: true });
    for (const [name, file] of Object.entries(files)) writeFileSync(`${to}/${name}.json`, JSON.stringify(file));
    console.log(`trip costs: saved ${Object.keys(files).length} files in ${to}`);
  } catch (e) {
    console.warn(`trip costs: couldn't save them (${e.message}). The pages ask the API.`);
  }
}
