// Draws each page once at build time, without a browser, so its words and links
// are in the HTML file itself. Built by `vite build --ssr` and run by
// scripts/prerender.mjs; the browser then carries on from that HTML (main.tsx).
import { Writable } from "node:stream";
import { renderToPipeableStream } from "react-dom/server";
import { StaticRouter } from "react-router";
import { Providers, Site } from "./App";
import { PAGE_PATHS, type PagePath } from "./seo/pageMeta";
import { renderNotFoundHtml, renderPageHtml, renderShellHtml, withBody } from "./seo/renderPageHtml";

export { PAGE_PATHS, renderShellHtml };

// The address 404.html is drawn at. Any address that isn't a page shows the same thing.
const NOT_FOUND_PATH = "/404";

// Waits for every part, the separately loaded fit check included, before writing
// anything, and fails the build if any part throws.
export const renderBody = (path: string): Promise<string> =>
  new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    const sink = new Writable({
      write(chunk: Buffer, _encoding, done) {
        chunks.push(chunk);
        done();
      },
    });
    sink.on("finish", () => resolve(Buffer.concat(chunks).toString("utf8")));
    const { pipe } = renderToPipeableStream(
      <Providers>
        <StaticRouter location={path}>
          <Site />
        </StaticRouter>
      </Providers>,
      { onAllReady: () => pipe(sink), onShellError: reject, onError: reject },
    );
  });

export const renderPage = async (template: string, path: PagePath) =>
  withBody(renderPageHtml(template, path), await renderBody(path));

export const renderNotFound = async (template: string) =>
  withBody(renderNotFoundHtml(template), await renderBody(NOT_FOUND_PATH));
