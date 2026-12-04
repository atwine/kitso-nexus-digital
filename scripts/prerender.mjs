// The last build step (package.json "build:pages"). After `vite build` (the
// browser files, into dist/) and `vite build --ssr` (the page saver, into
// dist-ssr/), writes each page's finished HTML into dist/:
//   index.html, services.html, ...  one per page in src/seo/pageMeta.ts
//   404.html    the "not found" page, sent for any address that isn't a page
//   shell.html  the empty page the fit check report is drawn in (public/_redirects)
// Safe to run again on the same build: the first run copies the empty page
// Vite wrote (dist/index.html) to dist-ssr/template.html, and every run starts
// from that copy. Each file is written whole to a temporary name, then renamed
// into place, so a crash never leaves half a page.
import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const dist = resolve(root, "dist");
const { PAGE_PATHS, renderPage, renderNotFound, renderShellHtml } = await import(
  new URL("../dist-ssr/entry-server.js", import.meta.url).href
);

const writeWhole = (file, html) => {
  writeFileSync(`${file}.tmp`, html);
  renameSync(`${file}.tmp`, file);
};

const kept = resolve(root, "dist-ssr/template.html");
if (!existsSync(kept)) writeWhole(kept, readFileSync(resolve(dist, "index.html"), "utf8"));
const template = readFileSync(kept, "utf8");

for (const path of PAGE_PATHS) {
  const file = path === "/" ? "index.html" : `${path.slice(1)}.html`;
  writeWhole(resolve(dist, file), await renderPage(template, path));
}
writeWhole(resolve(dist, "404.html"), await renderNotFound(template));
writeWhole(resolve(dist, "shell.html"), renderShellHtml(template));

console.log(`prerender: saved ${PAGE_PATHS.length} pages, 404.html and shell.html into dist/`);
