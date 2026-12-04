// @vitest-environment node
// The build draws each page with no browser at all, exactly as here.
/// <reference types="node" />
import { readFileSync } from "fs";
import { resolve } from "path";
import { describe, expect, it } from "vitest";
import { PAGE_PATHS, renderBody, renderNotFound, renderPage } from "./entry-server";

const template = readFileSync(resolve(__dirname, "../index.html"), "utf8");

// The fit check has its own small header with no menu or footer (App.tsx).
const WITH_MENU = PAGE_PATHS.filter((path) => path !== "/fit");

describe("pages saved at build time", () => {
  it.each(PAGE_PATHS)("%s holds its heading and words", async (path) => {
    const body = await renderBody(path);
    expect(body).toMatch(/<h1[\s>]/);
    expect(body.replace(/<[^>]*>/g, "").length).toBeGreaterThan(300);
  });

  it.each(WITH_MENU)("%s links to every page, so search engines can follow them", async (path) => {
    const body = await renderBody(path);
    for (const page of PAGE_PATHS) expect(body).toContain(`href="${page}"`);
  });

  it("saves the fit check's first screen, not the loading placeholder", async () => {
    expect(await renderBody("/fit")).toContain("Start the check");
  });

  it.each(PAGE_PATHS)("%s saves nothing that depends on the visitor or the time", async (path) => {
    const body = await renderBody(path);
    expect(body).not.toContain("cookie-banner-title");
    expect(body).not.toContain("exit-popup-title");
    expect(body).not.toMatch(/We(&#x27;|')re (open|closed) now/);
    expect(body).not.toContain("Continue where you left off");
  });

  it("puts the words inside the page the browser picks up, with the page's own head", async () => {
    const html = await renderPage(template, "/services");
    expect(html).toContain("<title>Our Services");
    expect(html).toMatch(/<div id="root"><[^/]/);
    expect(html).toContain('<meta name="robots" content="index, follow" />');
  });

  it("draws the not-found page for 404.html, kept out of search results", async () => {
    const html = await renderNotFound(template);
    expect(html).toContain("This page doesn&#x27;t exist.");
    expect(html).toContain("<title>Page not found | Kitso Nexus Advisory</title>");
    expect(html).toContain('<meta name="robots" content="noindex" />');
  });
});
