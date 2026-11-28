import { configure } from "@testing-library/dom";
import "@testing-library/jest-dom/vitest";

// The mock API adds a real (if small) async delay, and a cold test run (first
// run after install, or a slower machine) can occasionally exceed Testing
// Library's default 1000ms `waitFor` timeout even when nothing is actually
// wrong. 5s gives real failures time to be real failures without slowing
// down the common case, since `waitFor` resolves as soon as the assertion
// passes rather than waiting out the full timeout.
configure({ asyncUtilTimeout: 5000 });

// Node 22.12+ ships its own experimental native `localStorage` global, which
// can shadow jsdom's working one for any code that references the bare
// `localStorage` identifier instead of `window.localStorage` (app code is
// pinned to `window.localStorage` explicitly — see store/uiStore.ts — but
// this guards against any dependency that isn't). Node's version throws
// without `--localstorage-file`, so force the bare global back to jsdom's.
try {
  Object.defineProperty(globalThis, "localStorage", {
    value: window.localStorage,
    configurable: true,
    writable: true,
  });
} catch {
  // Best-effort: some Node versions may not allow redefining this.
}

// jsdom does not implement matchMedia; the app uses it for the 768px drawer breakpoint.
if (!window.matchMedia) {
  window.matchMedia = (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  });
}
