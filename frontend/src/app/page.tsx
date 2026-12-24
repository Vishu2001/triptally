import { readFile } from "node:fs/promises";

import HomeView from "@/components/HomeView";
import type { Catalog } from "@/lib/types";

/**
 * From the copy of the catalog saved with the site (scripts/catalog.mjs), so the form is in the page from the start.
 * The cities, which are most of it, come after: they're only needed once a list is opened or a link is read.
 */
async function savedCatalog(): Promise<Catalog | null> {
  try {
    const all: Catalog = JSON.parse(await readFile("public/catalog.json", "utf8"));
    return { ...all, cities: [] };
  } catch {
    return null; // there's no copy: the form waits for the API
  }
}

// The home page ("/"): a photo hero that changes with the destination, then the planner.
export default async function Home() {
  return <HomeView saved={await savedCatalog()} />;
}
