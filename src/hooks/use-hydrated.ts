import { useSyncExternalStore } from "react";

const noChanges = () => () => {};

/**
 * False while the page is being saved at build time and while the browser picks
 * that saved page up; true straight after, and from the start on pages the
 * browser draws itself. Use it for anything that depends on this visitor or the
 * current time, so the saved page and the browser's first draw match.
 */
export const useHydrated = (): boolean =>
  useSyncExternalStore(
    noChanges,
    () => true,
    () => false,
  );
