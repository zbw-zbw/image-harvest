// e2e: three-width layout invariants for the side panel.
//
// Chrome lets the side panel be dragged from its ~400px minimum up to a
// wide window width, but the layout used to be eyeballed only at the 620px
// default. This spec pins what must hold at all shapes without
// committing pixel baselines: a baseline recorded on macOS never matches
// the Ubuntu font stack CI renders with, so a screenshot diff would be a
// permanent red (2026-12-08 review #8). Instead we assert the geometric
// invariants that tell a human "the layout is intact", and attach a
// viewport screenshot to the run report for eyeballing.
//
// Shapes covered:
//   - 400x600  Chrome's narrowest usable panel
//   - 580x600  the keycap-hidden tier in nl (widest Latin row without `?`)
//   - 620x600  the default
//   - 800x600  Firefox's popup ceiling (spike-2026-12-02 §5: ~800x600)
//   - 1280x800 a wide window panel
//   - 400/580/620 in zh-CN and ja: CJK catalogues wrap differently and only
//     ever ship inside the narrow panel, so these are the widths that
//     decide whether a long label clips or overflows.
import { test, expect, type Page } from '@playwright/test';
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
  // Context first: it closes every page, which is what releases the
  // keep-alive sockets the fixture server's close() waits on.
  await ext?.context.close();
  await fixtureServer?.close();
});

const VIEWPORTS = [
  { label: 'narrow', width: 400, height: 600 },
  { label: 'mid-nl', width: 580, height: 600, locale: 'nl' },
  { label: 'default', width: 620, height: 600 },
  { label: 'firefox-max', width: 800, height: 600 },
  { label: 'wide', width: 1280, height: 800 },
] as const;

const CJK_LOCALES = [
  { locale: 'zh-CN', label: 'zh-cn' },
  { locale: 'ja', label: 'ja' },
] as const;

const CJK_WIDTHS = [400, 580, 620] as const;

interface Box {
  top: number;
  bottom: number;
  left: number;
  right: number;
  width: number;
  height: number;
}

interface LayoutMetrics {
  docScrollWidth: number;
  docClientWidth: number;
  overflowing: string[];
  statusBar: Box | null;
  buttonTops: number[];
  download: Box | null;
  grid: Box | null;
  gridScroll: { scrollWidth: number; clientWidth: number } | null;
  cards: number;
}

async function settleAt(sidepanel: Page, width: number, height: number): Promise<LayoutMetrics> {
  await sidepanel.setViewportSize({ width, height });
  await sidepanel.evaluate(() => document.fonts.ready.then(() => undefined));
  // Resizing restyles the buttons through container-query breakpoints,
  // and their `transition: all 0.2s` keeps the OLD sizes for the first
  // frames — at 620px the wider pre-resize row wraps and only settles
  // back onto one row once the transition ends. Poll until the height
  // has held still for 100ms so we measure the settled layout (a truly
  // broken width stays broken, and then the assertions below fail).
  await expect
    .poll(
      () =>
        sidepanel.evaluate(async () => {
          const bar = document.querySelector('.status-bar');
          if (!bar) return -1;
          const before = bar.getBoundingClientRect().height;
          await new Promise((resolve) => setTimeout(resolve, 100));
          const after = bar.getBoundingClientRect().height;
          return Math.abs(after - before) < 0.5 ? after : -1;
        }),
      { timeout: 5_000, intervals: [50] }
    )
    .toBeGreaterThan(0);

  return sidepanel.evaluate(() => {
    const rectOf = (el: Element) => {
      const r = el.getBoundingClientRect();
      return {
        top: r.top,
        bottom: r.bottom,
        left: r.left,
        right: r.right,
        width: r.width,
        height: r.height,
      };
    };
    const query = (sel: string) => {
      const el = document.querySelector(sel);
      return el ? rectOf(el) : null;
    };
    const statusBar = query('.status-bar');
    // display:contents mounts (e.g. #batch-ops-mount) have no box; only
    // real buttons say anything about rows.
    const buttonTops = [...document.querySelectorAll('.status-buttons > *')]
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.width > 0 && r.height > 0)
      .map((r) => r.top);
    // Name the offenders: a bare count says nothing when CI goes red
    // on a wider font stack.
    const overflowing = [...document.querySelectorAll('body *')]
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.right > window.innerWidth + 1;
      })
      .slice(0, 5)
      .map((el) => {
        const cls = typeof el.className === 'string' ? el.className.split(' ')[0] : '';
        return `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}${cls ? `.${cls}` : ''}`;
      });
    const grid = document.querySelector('#image-grid');
    return {
      docScrollWidth: document.documentElement.scrollWidth,
      docClientWidth: document.documentElement.clientWidth,
      overflowing,
      statusBar,
      buttonTops,
      download: query('#btn-download'),
      grid: grid ? rectOf(grid) : null,
      gridScroll: grid ? { scrollWidth: grid.scrollWidth, clientWidth: grid.clientWidth } : null,
      cards: document.querySelectorAll('#image-grid .image-card').length,
    };
  });
}

function expectLayoutIntact(m: LayoutMetrics, size: { width: number; height: number }): void {
  // Nothing may stick out horizontally at any width.
  expect(m.docScrollWidth - m.docClientWidth, 'page scrolls horizontally').toBeLessThanOrEqual(1);
  expect(m.overflowing, 'elements past the right edge').toEqual([]);

  // The status bar is pinned to the bottom of the panel and stays one
  // single-height row (a wrapped row doubles this past 45px).
  expect(m.statusBar).not.toBeNull();
  const statusBar = m.statusBar!;
  expect(statusBar.bottom, 'status bar detached from the bottom').toBeGreaterThanOrEqual(
    size.height - 1
  );
  expect(statusBar.top).toBeLessThan(size.height);
  expect(statusBar.height, 'status bar grew past one row').toBeLessThanOrEqual(45);

  // All buttons of the row share a baseline. Centre-aligned buttons of
  // different heights drift a few px; a wrapped button is off by 20+.
  expect(m.buttonTops.length, 'no status buttons rendered').toBeGreaterThanOrEqual(2);
  expect(
    Math.max(...m.buttonTops) - Math.min(...m.buttonTops),
    'status buttons wrapped onto a second row'
  ).toBeLessThanOrEqual(4);

  // The primary CTA stays inside the panel and above the fold.
  expect(m.download).not.toBeNull();
  const download = m.download!;
  expect(download.width).toBeGreaterThan(0);
  expect(download.right, 'download button clipped on the right').toBeLessThanOrEqual(size.width);
  expect(download.bottom, 'download button below the viewport').toBeLessThanOrEqual(size.height);

  // The grid takes the space above the status bar without overflowing.
  expect(m.grid).not.toBeNull();
  const grid = m.grid!;
  expect(grid.top).toBeGreaterThan(0);
  expect(grid.bottom, 'grid runs under the status bar').toBeLessThanOrEqual(statusBar.top + 1);
  expect(m.gridScroll!.scrollWidth, 'grid overflows horizontally').toBeLessThanOrEqual(
    m.gridScroll!.clientWidth
  );
  expect(m.cards).toBeGreaterThan(0);
}

for (const vp of VIEWPORTS) {
  test(`layout holds at ${vp.label} ${vp.width}x${vp.height}`, async ({}, testInfo) => {
    const { fixturePage, sidepanel, sidepanelErrors } = await openSidepanelWithImages(
      ext.context,
      fixtureServer,
      ext.extensionId,
      'locale' in vp ? { locale: vp.locale } : undefined
    );

    try {
      const m = await settleAt(sidepanel, vp.width, vp.height);

      // Capture evidence before asserting so a failing width still comes
      // with a picture of what it looked like.
      const shot = await sidepanel.screenshot();
      await testInfo.attach(`sidepanel-${vp.label}.png`, {
        body: shot,
        contentType: 'image/png',
      });

      expectLayoutIntact(m, vp);
      expect(sidepanelErrors).toEqual([]);
    } finally {
      await sidepanel.close();
      await fixturePage.close();
    }
  });
}

for (const loc of CJK_LOCALES) {
  for (const width of CJK_WIDTHS) {
    test(`${loc.label} copy holds at ${width}x600`, async ({}, testInfo) => {
      const { fixturePage, sidepanel, sidepanelErrors } = await openSidepanelWithImages(
        ext.context,
        fixtureServer,
        ext.extensionId,
        { locale: loc.locale }
      );

      try {
        // Prove the catalogue actually took effect before trusting any
        // geometry: the nudge CTA is the widest label in the strip.
        const cta = sidepanel.locator('#btn-download-nudge');
        await expect(cta).toBeVisible({ timeout: 5_000 });
        await expect(cta).toHaveText(/[\u3040-\u30ff\u4e00-\u9fff]/);

        const m = await settleAt(sidepanel, width, 600);

        const shot = await sidepanel.screenshot();
        await testInfo.attach(`sidepanel-${loc.label}-${width}.png`, {
          body: shot,
          contentType: 'image/png',
        });

        expectLayoutIntact(m, { width, height: 600 });
        expect(sidepanelErrors).toEqual([]);
      } finally {
        await sidepanel.close();
        await fixturePage.close();
      }
    });
  }
}
