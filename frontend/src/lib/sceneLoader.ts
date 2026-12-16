import { SCENE_WIDTHS } from "./sceneWidths.mjs";

/** Where next/image finds a destination photo at a given width: /scenes/goa.jpg at 640 is /scenes/640/goa.webp. */
export default function sceneLoader({ src, width }: { src: string; width: number }) {
  const size = SCENE_WIDTHS.find((w) => w >= width) ?? SCENE_WIDTHS[SCENE_WIDTHS.length - 1];
  return src.replace(/^\/scenes\/(.+)\.jpg$/, `/scenes/${size}/$1.webp`);
}
