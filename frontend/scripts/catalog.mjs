// Saves a copy of the API's catalog (places, towns, travel styles) as public/catalog.json, so the planner's
// form shows at once instead of waiting for the API to wake up. The site still asks the API for a fresh copy
// and uses that when it comes. Runs before every build; a missing API never fails the build.
import { writeFileSync } from "node:fs";

const api = process.env.NEXT_PUBLIC_API_URL;
const to = "public/catalog.json";

if (!api) {
  console.log("catalog: NEXT_PUBLIC_API_URL isn't set, so no saved catalog. The form waits for the API.");
} else {
  try {
    const res = await fetch(`${api}/api/catalog`, { signal: AbortSignal.timeout(60_000) });
    if (!res.ok) throw new Error(`the API answered ${res.status}`);
    writeFileSync(to, JSON.stringify(await res.json()));
    console.log(`catalog: saved ${to}`);
  } catch (e) {
    console.warn(`catalog: couldn't save a copy (${e.message}). The form waits for the API.`);
  }
}
