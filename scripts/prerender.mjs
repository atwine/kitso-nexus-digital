// The last build step (package.json "build"). After `vite build` (the browser
// files, into dist/) and `vite build --ssr` (the page saver, into dist-ssr/),
// writes each page's finished HTML into dist/:
//   index.html, services.html, ...  one per page in src/seo/pageMeta.ts
//   404.html    the "not found" page, sent for any address that isn't a page
//   shell.html  the empty page the fit check report is drawn in (public/_redirects)
// Safe to run again on the same build: the first run keeps the empty template
// Vite wrote in dist-ssr/, and every run starts from that copy.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const dist = resolve(root, "dist");
const { PAGE_PATHS, renderPage, renderNotFound, renderShellHtml } = await import(
  new URL("../dist-ssr/entry-server.js", import.meta.url).href
);

const kept = resolve(root, "dist-ssr/template.html");
if (!existsSync(kept)) writeFileSync(kept, readFileSync(resolve(dist, "index.html"), "utf8"));
const template = readFileSync(kept, "utf8");

for (const path of PAGE_PATHS) {
  const file = path === "/" ? "index.html" : `${path.slice(1)}.html`;
  writeFileSync(resolve(dist, file), await renderPage(template, path));
}
writeFileSync(resolve(dist, "404.html"), await renderNotFound(template));
writeFileSync(resolve(dist, "shell.html"), renderShellHtml(template));

console.log(`prerender: saved ${PAGE_PATHS.length} pages, 404.html and shell.html into dist/`);
