// e2e: "visible only" on a page that contains an iframe.
//
// Regression for the sub-frame responder bug: searchAllFrames (default on)
// injects the content script into every sub-frame, and CHECK_VISIBILITY used
// to be sent without a frameId — so the iframe's listener answered first and
// reported every main-frame URL as not found, hiding all images.
//
// Fixture: e2e/fixtures/page-with-iframe.html
//   - 2 visible top-frame images + 1 display:none top-frame image
//   - 1 iframe (iframe-inner.html) with 1 visible image
// Under the default visible-only filter exactly 3 cards must remain: the two
// visible top-frame images and the iframe image (reported by the main-frame
// extraction, so its element is only findable inside the iframe document).
//
// Single test on purpose: the visible-only toggle persists to
// chrome.storage.local and would leak across tests on the shared profile.
import { test, expect } from '@playwright/test';
import {
  launchExtension,
  openSidepanelWithImages,
  startFixtureServer,
  type FixtureServer,
  type LaunchedExtension,
} from './_helpers/launchExtension';

let ext: LaunchedExtension;
let fixtureServer: FixtureServer;

test.beforeAll(async () => {
  fixtureServer = await startFixtureServer();
  ext = await launchExtension();
});

test.afterAll(async () => {
  await ext?.context.close();
  await fixtureServer?.close();
});

const FIXTURE = 'page-with-iframe.html';

test('visible-only keeps main-frame images visible on a page with an iframe', async () => {
  const { sidepanel } = await openSidepanelWithImages(ext.context, fixtureServer, ext.extensionId, {
    fixture: FIXTURE,
  });

  await expect
    .poll(() => sidepanel.locator('#image-grid .image-card').count(), { timeout: 15_000 })
    .toBe(3);

  const visibleUrls = await sidepanel.evaluate(() => {
    const w = window as unknown as {
      __IH__: { store: { get: (k: string) => unknown } };
    };
    return (w.__IH__.store.get('allImages') as Array<{ url: string; visible?: boolean }>)
      .filter((i) => i.visible === true)
      .map((i) => i.url.split('/').pop());
  });
  expect(visibleUrls.sort()).toEqual(['mountain-road.jpg', 'sea-cliffs.jpg', 'waterfall.jpg']);
});
