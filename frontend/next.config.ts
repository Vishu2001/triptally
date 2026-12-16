import type { NextConfig } from "next";

import { SCENE_WIDTHS } from "./src/lib/sceneWidths.mjs";

const nextConfig: NextConfig = {
  // On Cloudflare Pages (which sets CF_PAGES) the site is plain files, in out/. Elsewhere it's a
  // small self-contained server for the Docker image.
  output: process.env.CF_PAGES ? "export" : "standalone",
  images: {
    loader: "custom",
    loaderFile: "./src/lib/sceneLoader.ts",
    deviceSizes: SCENE_WIDTHS.slice(1),
    imageSizes: SCENE_WIDTHS.slice(0, 1),
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
