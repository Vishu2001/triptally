// Puts the styles inside every page of the live site. In a file of their own, a connection that died before they came
// left the screen blank. Runs after every build; only the plain files for Cloudflare Pages (out/) need it.
//
// They go last in <head>. Chat apps read just the start of a page to preview a link (Slack: 32 KB), and the title and
// picture have to be in it. Next.js can do this itself (inlineCss), but puts the styles first.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const SITE = "out";

if (process.env.CF_PAGES) {
  for (const page of readdirSync(SITE, { recursive: true }).filter((f) => f.endsWith(".html"))) {
    let styles = "";
    const html = readFileSync(`${SITE}/${page}`, "utf8").replace(/<link rel="stylesheet" href="([^"]+)"/g, (link, file) => {
      // The font files are found from the style file's folder, /_next/static/chunks. A page has to name them in full.
      const css = readFileSync(SITE + file, "utf8").replace(/url\((["']?)\.\.\//g, "url($1/_next/static/");
      styles += `<style>${css}</style>`;
      // React looks for the link, and fetches the file when it's missing. A disabled link is there, but fetches nothing.
      return link.replace("<link", "<link disabled");
    });
    if (!styles) throw new Error(`No styles found in ${page}: has Next.js changed how it links them?`);
    writeFileSync(`${SITE}/${page}`, html.replace("</head>", () => `${styles}</head>`));
  }
}
