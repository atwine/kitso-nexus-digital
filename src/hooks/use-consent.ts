import { useSyncExternalStore } from "react";
import { consent, type ConsentState } from "@/lib/consent";

// What a page saved at build time assumes: nothing asked yet, so no banner. The
// visitor's real answer takes over as soon as the browser picks the page up.
const BEFORE_BROWSER: ConsentState = { needed: false, choice: null };

/** The visitor's cookie answer, kept current as it changes. */
export const useConsent = (): ConsentState =>
  useSyncExternalStore(consent.subscribe, consent.getState, () => BEFORE_BROWSER);
