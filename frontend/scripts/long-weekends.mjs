// Saves the long weekends and their trips from the big cities, one file for each in public/long-weekends/. The page
// (app/long-weekends-2027) shows these at once, also while the API is down, and then asks it for the latest prices.
// india.json is what it starts with: India's holidays, and for each weekend a trip from each of four cities.
// Runs before every build; a missing API never fails the build.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";

import { WEEKEND_CITIES, WEEKEND_PEOPLE, WEEKEND_TIER } from "../src/lib/weekendCities.mjs";

const api = process.env.NEXT_PUBLIC_API_URL;
const to = "public/long-weekends";
const FIRST = ["central", "mumbai", "bengaluru", "kolkata"];

async function ask(city, list) {
  const start = city === "central" ? { zone: city } : { city };
  const res = await fetch(`${api}/api/long-weekends`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...start, people: WEEKEND_PEOPLE, tier: WEEKEND_TIER, list }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`the API answered ${res.status} for ${city}`);
  return res.json();
}

/**
 * One trip from each city: in season if there is one, then the place shown least so far. times: how often each was.
 * None by air: a flight gets dearer as its day comes closer, and these prices stay as they are till the next build.
 */
function oneFromEach(answers, part, times) {
  return answers[0][part].map((weekend, i) => {
    const trips = [];
    answers.forEach((answer, city) => {
      const [trip] = answer[part][i].trips.filter((t) => t.mode !== "flight" && !trips.some((other) => other.destination === t.destination))
        .sort((a, b) => a.offSeason - b.offSeason || (times[a.destination] ?? 0) - (times[b.destination] ?? 0));
      if (!trip) return;
      trips.push({ ...trip, city: FIRST[city] });
      times[trip.destination] = (times[trip.destination] ?? 0) + 1;
    });
    return { ...weekend, trips };
  });
}

if (!api) {
  console.log("long weekends: NEXT_PUBLIC_API_URL isn't set, so nothing is saved. The page asks the API.");
} else {
  try {
    // One at a time: the server is small.
    const files = {};
    for (const [city] of WEEKEND_CITIES) files[city] = await ask(city);
    const india = [];
    for (const city of FIRST) india.push(await ask(city, "India"));
    const times = {};
    files.india = { ...india[0], from: null, weekends: oneFromEach(india, "weekends", times), breaks: oneFromEach(india, "breaks", times) };
    // All or nothing, so the files always belong together.
    rmSync(to, { recursive: true, force: true });
    mkdirSync(to, { recursive: true });
    for (const [name, file] of Object.entries(files)) writeFileSync(`${to}/${name}.json`, JSON.stringify(file));
    console.log(`long weekends: saved ${Object.keys(files).length} files in ${to}`);
  } catch (e) {
    console.warn(`long weekends: couldn't save them (${e.message}). The page asks the API.`);
  }
}
