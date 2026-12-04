/// <reference types="node" />
import { readdirSync, readFileSync } from "fs";
import { resolve } from "path";
import { describe, it, expect } from "vitest";
import { PAGE_META, PAGE_PATHS, PagePath, pageImage, pageUrl } from "./pageMeta";
import { renderPageHtml, renderShellHtml, withBody } from "./renderPageHtml";

const root = resolve(__dirname, "../..");
const template = readFileSync(resolve(root, "index.html"), "utf8");
const routes = PAGE_PATHS;

const headOf = (html: string) => new DOMParser().parseFromString(html, "text/html").head;
const attr = (head: HTMLHeadElement, selector: string, name: string) =>
  head.querySelector(selector)?.getAttribute(name);

describe("renderPageHtml", () => {
  it.each(routes)("writes %s's own tags into the page HTML", (route) => {
    const { title, description } = PAGE_META[route];
    const head = headOf(renderPageHtml(template, route));

    expect(head.querySelector("title")?.textContent).toBe(title);
    expect(attr(head, 'meta[name="description"]', "content")).toBe(description);
    expect(attr(head, 'link[rel="canonical"]', "href")).toBe(pageUrl(route));
    expect(attr(head, 'meta[property="og:title"]', "content")).toBe(title);
    expect(attr(head, 'meta[property="og:description"]', "content")).toBe(description);
    expect(attr(head, 'meta[property="og:url"]', "content")).toBe(pageUrl(route));
    expect(attr(head, 'meta[name="twitter:title"]', "content")).toBe(title);
    expect(attr(head, 'meta[name="twitter:description"]', "content")).toBe(description);
    expect(attr(head, 'meta[property="og:image"]', "content")).toBe(pageImage(route));
    expect(attr(head, 'meta[name="twitter:image"]', "content")).toBe(pageImage(route));
  });

  it("gives the fit check its own share picture, and that picture exists", () => {
    expect(pageImage("/fit")).toBe("https://www.kitsonexus.com/og/fit-check.jpg");
    expect(pageImage("/about")).toBe("https://www.kitsonexus.com/logo.jpeg");
    expect(() => readFileSync(resolve(root, "public/og/fit-check.jpg"))).not.toThrow();
  });

  it("fails loudly when index.html is missing a tag it should rewrite", () => {
    const broken = template.replace(/<link rel="canonical"[^>]*>/, "");
    expect(() => renderPageHtml(broken, "/about")).toThrow(/canonical/);
  });

  // A public/about/ folder next to the built about.html can make the host
  // serve the folder (then the SPA fallback) instead of the page's own HTML.
  it("has no public/ folder named after a page", () => {
    const folders = readdirSync(resolve(root, "public"), { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => `/${entry.name}`);
    expect(folders.filter((folder) => routes.includes(folder as PagePath))).toEqual([]);
  });

  it("marks the empty shell, which has no words of its own, as not for search results", () => {
    expect(attr(headOf(renderShellHtml(template)), 'meta[name="robots"]', "content")).toBe("noindex");
    expect(attr(headOf(renderPageHtml(template, "/about")), 'meta[name="robots"]', "content")).toBe("index, follow");
  });

  it("fills only an empty page, so a page is never saved into twice", () => {
    const filled = withBody(template, "<main>Hello</main>");
    expect(filled).toContain('<div id="root"><main>Hello</main></div>');
    expect(() => withBody(filled, "<main>Again</main>")).toThrow(/empty/);
  });

  it("covers exactly the pages listed in the sitemap", () => {
    const sitemap = readFileSync(resolve(root, "public/sitemap.xml"), "utf8");
    const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(locs.sort()).toEqual(routes.map(pageUrl).sort());
  });
});
