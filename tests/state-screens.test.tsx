// Component tests for sidepanel/components/StateScreens.tsx — the empty
// screen's three-way copy (UX sprint #1):
//   - Filters emptied the list      → "adjust filters" + Reset filters
//   - First scan found nothing       → "may lazy-load" + Deep scan shortcut
//   - Deep scan still found nothing  → "page has no images", no shortcut
// and the Deep scan shortcut delegates to the toolbar button so the
// free-tier quota gate stays in init.ts.
//
// Strategy: drive the real store by direct assignment (same pattern as
// tests/download-nudge-bar.test.tsx) and assert via t() so the tests stay
// decoupled from the catalogue wording.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/preact';

import { StateScreens } from '../sidepanel/components/StateScreens';
import { store } from '../sidepanel/state';
import { t } from '../shared/i18n';
import { installChromeMock, uninstallChromeApiMock } from './_helpers/chromeApiMock';

beforeEach(() => {
  store.reset();
  document.body.innerHTML = '';
  // RestrictedScreen reads chrome.runtime.getManifest on render.
  installChromeMock();
});

afterEach(() => {
  cleanup();
  document.body.innerHTML = '';
  uninstallChromeApiMock();
  store.reset();
});

function renderEmpty(info: { isNoResults: boolean; afterDeepScan?: boolean }): Element {
  store.set('emptyInfo', info);
  store.set('uiScreen', 'empty');
  return render(<StateScreens />).container;
}

describe('<StateScreens> — empty screen variants', () => {
  it('first scan with zero images: lazy-load copy + Deep scan shortcut + Rescan', () => {
    const container = renderEmpty({ isNoResults: false });

    expect(container.querySelector('.empty-state-desc')?.textContent).toBe(
      t('empty_no_images_desc')
    );
    const deepBtn = container.querySelector('.empty-state-actions button');
    expect(deepBtn?.textContent).toContain(t('toolbar_deep_scan'));
    expect(container.querySelector('#btn-reset-filters')?.textContent).toContain(
      t('empty_rescan_images')
    );
  });

  it('after a deep scan on the same tab: "no images" copy and NO deep-scan shortcut', () => {
    const container = renderEmpty({ isNoResults: false, afterDeepScan: true });

    expect(container.querySelector('.empty-state-desc')?.textContent).toBe(
      t('empty_no_images_after_deep_desc')
    );
    const buttons = container.querySelectorAll('.empty-state-actions button');
    expect(buttons).toHaveLength(1);
    expect(container.querySelector('#btn-reset-filters')).not.toBeNull();
  });

  it('filters emptied the list: "adjust filters" copy + Reset filters, no deep-scan shortcut', () => {
    const container = renderEmpty({ isNoResults: true });

    expect(container.querySelector('.empty-state-desc')?.textContent).toBe(
      t('empty_no_results_desc')
    );
    expect(container.querySelectorAll('.empty-state-actions button')).toHaveLength(1);
    expect(container.querySelector('#btn-reset-filters')?.textContent).toContain(
      t('empty_reset_filters')
    );
  });

  it('the Deep scan shortcut clicks the toolbar #btn-deep-scan (quota gate stays in init.ts)', () => {
    const toolbarBtn = document.createElement('button');
    toolbarBtn.id = 'btn-deep-scan';
    document.body.appendChild(toolbarBtn);
    const toolbarClick = vi.fn();
    toolbarBtn.addEventListener('click', toolbarClick);

    const container = renderEmpty({ isNoResults: false });
    fireEvent.click(container.querySelector('.empty-state-actions button') as HTMLElement);

    expect(toolbarClick).toHaveBeenCalledTimes(1);
  });
});
