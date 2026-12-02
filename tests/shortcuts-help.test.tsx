// Tests for sidepanel/components/ShortcutsHelp.tsx — the lazy-loaded keyboard
// cheat sheet:
//   - Renders one row per shortcut with the i18n descriptions
//   - Overlay / close button unmount it (host div removed from the DOM)
//   - Opening twice toggles closed instead of stacking a second host

import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { fireEvent } from '@testing-library/preact';

import { openShortcutsHelp } from '../sidepanel/components/ShortcutsHelp';
import { t } from '../shared/i18n';

beforeEach(() => {
  document.body.innerHTML = '';
});

afterEach(() => {
  // Leave no capture-phase listener behind for other test files.
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }));
  document.body.innerHTML = '';
});

describe('openShortcutsHelp', () => {
  it('renders the shortcut rows into its own host', () => {
    openShortcutsHelp();
    const host = document.getElementById('shortcuts-help-host');
    expect(host).not.toBeNull();
    const rows = host!.querySelectorAll('.shortcuts-table tr');
    expect(rows).toHaveLength(7);
    expect(host!.textContent).toContain(t('shortcuts_title'));
    expect(host!.textContent).toContain(t('shortcuts_jk'));
    const dialog = host!.querySelector('[role="dialog"]');
    expect(dialog?.getAttribute('aria-label')).toBe(t('shortcuts_title'));
  });

  it('overlay click closes it and removes the host', () => {
    openShortcutsHelp();
    const host = document.getElementById('shortcuts-help-host')!;
    fireEvent.click(host.querySelector('.modal-overlay') as HTMLElement);
    expect(document.getElementById('shortcuts-help-host')).toBeNull();
  });

  it('close button closes it', () => {
    openShortcutsHelp();
    const host = document.getElementById('shortcuts-help-host')!;
    fireEvent.click(host.querySelector('.confirm-dialog-close-btn') as HTMLElement);
    expect(document.getElementById('shortcuts-help-host')).toBeNull();
  });

  it('a second open call toggles it closed instead of stacking', () => {
    openShortcutsHelp();
    openShortcutsHelp();
    expect(document.getElementById('shortcuts-help-host')).toBeNull();
    // And it can be reopened cleanly afterwards.
    openShortcutsHelp();
    expect(document.getElementById('shortcuts-help-host')).not.toBeNull();
  });
});
