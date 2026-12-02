// Runtime capability probes for browsers that share the Chromium code path
// but lack a Chrome-only API. Probing the API (not the UA) keeps one bundle:
// the Firefox build is the same code with chrome.sidePanel simply absent.
//
// Firefox MV3 has no sidePanel API and no plan for one; the extension falls
// back to its popup surface there. Every chrome.sidePanel call site must be
// gated by this — a bare call throws "Cannot read properties of undefined".
export function supportsSidePanel(): boolean {
  return typeof chrome !== 'undefined' && typeof chrome.sidePanel !== 'undefined';
}
