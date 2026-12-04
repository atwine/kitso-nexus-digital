// The browser carries on from each page saved at build time (main.tsx) instead
// of drawing it again. If its first draw differs from the saved page, React
// throws the saved page away or leaves stale parts in place, so each page must match.
import { act } from "react";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToPipeableStream } from "react-dom/server";
import { screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import { PAGE_PATHS, renderBody } from "./entry-server";

// Development-only warning when the page saver and the browser side share one
// program, as they do only in this test.
const SHARED_PROGRAM = /Detected multiple renderers concurrently rendering the same context provider/;
const warnings = () => consoleError.mock.calls.map(([message]) => String(message)).filter((message) => !SHARED_PROGRAM.test(message));

let root: Root | null = null;
let container: HTMLElement;
const recoverable = vi.fn();
let consoleError: ReturnType<typeof vi.spyOn>;

// For real, saving a page (the build) and picking it up (a browser) happen in two
// separate programs. Here they share one, and React's page saver leaves the router
// and other surroundings of its last part set when that part loaded later (the fit
// check). Saving an empty page clears them, so the browser side starts as fresh.
const clearSaverState = () =>
  new Promise<void>((resolve) => {
    renderToPipeableStream(<></>, { onAllReady: resolve });
  });

// Sets up the page the way a visitor gets it: the saved HTML at that address.
const openSavedPage = async (path: string, savedAt = path) => {
  container.innerHTML = await renderBody(savedAt);
  await clearSaverState();
  window.history.replaceState(null, "", path);
};

const pickUp = async () => {
  consoleError = vi.spyOn(console, "error");
  await act(async () => {
    root = hydrateRoot(container, <App />, { onRecoverableError: recoverable });
  });
};

beforeEach(() => {
  container = document.createElement("div");
  container.id = "root";
  document.body.appendChild(container);
  localStorage.clear();
  sessionStorage.clear();
});

afterEach(() => {
  act(() => root?.unmount());
  root = null;
  container.remove();
  recoverable.mockReset();
  consoleError?.mockRestore();
  vi.useRealTimers();
});

describe("the browser picking up a saved page", () => {
  it.each(PAGE_PATHS)("%s is picked up as saved, with no redraw and no warnings", async (path) => {
    await openSavedPage(path);
    const heading = container.querySelector("h1");
    await pickUp();
    expect(recoverable).not.toHaveBeenCalled();
    expect(warnings()).toEqual([]);
    // The very same heading element is still there, so React kept the saved page.
    expect(container.querySelector("h1")).toBe(heading);
  });

  it("picks up the not-found page at any made-up address", async () => {
    await openSavedPage("/no-such-page", "/404");
    await pickUp();
    expect(recoverable).not.toHaveBeenCalled();
    expect(warnings()).toEqual([]);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("This page doesn't exist.");
  });

  it("fills in the office open or closed line once the page is picked up", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-07T09:00:00+02:00") }); // a Monday morning in Gaborone
    await openSavedPage("/contact");
    expect(container.textContent).not.toMatch(/We're (open|closed) now/);
    await pickUp();
    expect(recoverable).not.toHaveBeenCalled();
    expect(container.textContent).toContain("We're open now, until 17:00 in Gaborone");
  });

  it("takes someone with saved answers on to 'Continue where you left off'", async () => {
    await openSavedPage("/fit");
    localStorage.setItem("kitso-fit-check-progress", JSON.stringify({ savedAt: Date.now(), source: null, draft: { teamSize: "6-20" } }));
    await pickUp();
    await waitFor(() => expect(screen.getByRole("button", { name: /Continue where you left off/ })).toBeInTheDocument());
    expect(recoverable).not.toHaveBeenCalled();
    expect(warnings()).toEqual([]);
  });
});
