// Makes smaller copies of the big destination photos, so a phone doesn't download a laptop's photo.
// Runs before every build and dev start. Next.js can do this on the fly, but only with a server of
// its own, and the live site has none (Cloudflare Pages serves plain files).
import { mkdirSync, readdirSync, statSync } from "node:fs";
import sharp from "sharp";

import { SCENE_WIDTHS } from "../src/lib/sceneWidths.mjs";

const FROM = "public/scenes";
const changed = (file) => statSync(file, { throwIfNoEntry: false })?.mtimeMs ?? 0;

for (const width of SCENE_WIDTHS) {
  const to = `${FROM}/${width}`;
  mkdirSync(to, { recursive: true });
  for (const photo of readdirSync(FROM).filter((f) => f.endsWith(".jpg"))) {
    const copy = `${to}/${photo.replace(".jpg", ".webp")}`;
    if (changed(copy) < changed(`${FROM}/${photo}`)) await sharp(`${FROM}/${photo}`).resize({ width, withoutEnlargement: true }).webp({ quality: 78 }).toFile(copy);
  }
}
