// e2e: three-width layout invariants for the side panel.
//
// Chrome lets the side panel be dragged from its ~400px minimum up to a
// wide window width, but the layout used to be eyeballed only at the 620px
// default. This spec pins what must hold at all three shapes without
// committing pixel baselines: a baseline recorded on macOS never matches
// the Ubuntu font stack CI renders with, so a screenshot diff would be a
// permanent red (2026-12-08 review #8). Instead we assert the geometric
// invariants that tell a human "the layout is intact", and attach a
// viewport screenshot to the run report for eyeballing.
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
  // Context first: it closes every page, which is what releases the
  // keep-alive sockets the fixture server's close() waits on.
  await ext?.context.close();
  await fixtureServer?.close();
});

const VIEWPORTS = [
  { label: 'narrow', width: 400, height: 600 },
  { label: 'default', width: 620, height: 600 },
  { label: 'wide', width: 1280, height: 800 },
] as const;

for (const vp of VIEWPORTS) {
  test(`layout holds at ${vp.label} ${vp.width}x${vp.height}`, async ({}, testInfo) => {
    const { fixturePage, sidepanel, sidepanelErrors } = await openSidepanelWithImages(
      ext.context,
      fixtureServer,
      ext.extensionId
    );

    try {
      await sidepanel.setViewportSize({ width: vp.width, height: vp.height });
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

      const m = await sidepanel.evaluate(() => {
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
          gridScroll: grid
            ? { scrollWidth: grid.scrollWidth, clientWidth: grid.clientWidth }
            : null,
          cards: document.querySelectorAll('#image-grid .image-card').length,
        };
      });

      // Capture evidence before asserting so a failing width still comes
      // with a picture of what it looked like.
      const shot = await sidepanel.screenshot();
      await testInfo.attach(`sidepanel-${vp.label}.png`, {
        body: shot,
        contentType: 'image/png',
      });

      // Nothing may stick out horizontally at any width.
      expect(m.docScrollWidth - m.docClientWidth, 'page scrolls horizontally').toBeLessThanOrEqual(
        1
      );
      expect(m.overflowing, 'elements past the right edge').toEqual([]);

      // The status bar is pinned to the bottom of the panel and stays one
      // single-height row (a wrapped row doubles this past 45px).
      expect(m.statusBar).not.toBeNull();
      const statusBar = m.statusBar!;
      expect(statusBar.bottom, 'status bar detached from the bottom').toBeGreaterThanOrEqual(
        vp.height - 1
      );
      expect(statusBar.top).toBeLessThan(vp.height);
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
      expect(download.right, 'download button clipped on the right').toBeLessThanOrEqual(vp.width);
      expect(download.bottom, 'download button below the viewport').toBeLessThanOrEqual(vp.height);

      // The grid takes the space above the status bar without overflowing.
      expect(m.grid).not.toBeNull();
      const grid = m.grid!;
      expect(grid.top).toBeGreaterThan(0);
      expect(grid.bottom, 'grid runs under the status bar').toBeLessThanOrEqual(statusBar.top + 1);
      expect(m.gridScroll!.scrollWidth, 'grid overflows horizontally').toBeLessThanOrEqual(
        m.gridScroll!.clientWidth
      );
      expect(m.cards).toBeGreaterThan(0);

      expect(sidepanelErrors).toEqual([]);
    } finally {
      await sidepanel.close();
      await fixturePage.close();
    }
  });
}
