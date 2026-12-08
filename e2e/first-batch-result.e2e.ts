// e2e: the one-shot first-batch result card (v1.2.22, ux-review 12-07 #10).
//
// The strip replaces the download nudge bar right after a successful batch
// and reports what the run produced ("Saved 6 images in 1s"). This spec
// covers the wiring only — the app shell slot, the mount, the claim — while
// the count/telemetry rules live in tests/sidepanel-zip-partial-failure.
//
// Setup: free user, default fixture (6 images, well under the free ZIP cap
// so no wall interferes) and a stubbed chrome.downloads.
import { test, expect } from '@playwright/test';
import {
  launchExtension,
  openSidepanelWithImages,
  readDownloadCalls,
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

test('the first batch leaves a result card where the nudge bar was', async () => {
  const { fixturePage, sidepanel, sidepanelErrors } = await openSidepanelWithImages(
    ext.context,
    fixtureServer,
    ext.extensionId,
    { stubDownloads: true }
  );

  try {
    const nudge = sidepanel.locator('#download-nudge-bar');
    await expect(nudge).toBeVisible({ timeout: 5_000 });

    await sidepanel.click('#btn-download-nudge');

    const card = sidepanel.locator('#first-batch-result-bar');
    await expect(card).toBeVisible({ timeout: 15_000 });
    await expect(card).toContainText(/Saved \d+ images in \d+s/);
    // The nudge hands the strip over instead of stacking under the card.
    await expect(nudge).toBeHidden();
    expect(await readDownloadCalls(sidepanel)).toHaveLength(1);

    // JS click: the rating nudge can land in the same corner after the
    // batch, and an occlusion error would say nothing about this card.
    await sidepanel.evaluate(() => {
      (document.querySelector('.first-batch-result-close') as HTMLElement | null)?.click();
    });
    await expect(card).toBeHidden();

    expect(sidepanelErrors).toEqual([]);
  } finally {
    await sidepanel.close();
    await fixturePage.close();
  }
});
