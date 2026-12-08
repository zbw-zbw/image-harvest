// Tests for sidepanel/components/FirstBatchResultBar.tsx — the one-shot
// "Saved N images in Ms" strip that takes over the download nudge's slot
// right after the first successful batch (v1.2.22, ux-review 12-07 #10).
//
// Scope:
//   - Hidden until actions.ts sets state.firstBatchResult
//   - Renders the count + seconds from the store
//   - Yields to the inline wall bars and to non-image screens
//   - Close clears the store field
//
// Out of scope: the once-per-install claim and the impression telemetry —
// both live at the trigger site and are covered by
// tests/sidepanel-zip-partial-failure.test.tsx.
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/preact';

import { state } from '../sidepanel/state';

let FirstBatchResultBar: (typeof import('../sidepanel/components/FirstBatchResultBar'))['FirstBatchResultBar'];

beforeAll(async () => {
  ({ FirstBatchResultBar } = await import('../sidepanel/components/FirstBatchResultBar'));
});

function resetState(): void {
  state.firstBatchResult = null;
  state.uiScreen = 'images';
  state.zipWall = null;
  state.quotaWall = null;
}

beforeEach(resetState);

afterEach(() => {
  cleanup();
  resetState();
});

describe('<FirstBatchResultBar>', () => {
  it('renders nothing until a first batch has been claimed', () => {
    const { container } = render(<FirstBatchResultBar />);
    expect(container.querySelector('.first-batch-result-bar')).toBeNull();
  });

  it('renders the count and duration the store carries', () => {
    state.firstBatchResult = { count: 12, seconds: 3 };
    const { container } = render(<FirstBatchResultBar />);

    const bar = container.querySelector('.first-batch-result-bar');
    expect(bar).not.toBeNull();
    expect(bar?.getAttribute('role')).toBe('status');
    expect(container.textContent).toContain('12');
    expect(container.textContent).toContain('3s');
  });

  it('yields to the inline wall bars', () => {
    state.firstBatchResult = { count: 12, seconds: 3 };

    state.zipWall = { count: 40, max: 30, images: [] };
    expect(
      render(<FirstBatchResultBar />).container.querySelector('.first-batch-result-bar')
    ).toBeNull();
    cleanup();

    resetState();
    state.firstBatchResult = { count: 12, seconds: 3 };
    state.quotaWall = { feature: 'deep_scan', limit: 3 };
    expect(
      render(<FirstBatchResultBar />).container.querySelector('.first-batch-result-bar')
    ).toBeNull();
  });

  it('stays off non-image screens', () => {
    state.firstBatchResult = { count: 12, seconds: 3 };
    state.uiScreen = 'empty';
    const { container } = render(<FirstBatchResultBar />);
    expect(container.querySelector('.first-batch-result-bar')).toBeNull();
  });

  it('close clears the store field', () => {
    state.firstBatchResult = { count: 2, seconds: 1 };
    const { container } = render(<FirstBatchResultBar />);
    const close = container.querySelector('.first-batch-result-close') as HTMLElement | null;
    expect(close).not.toBeNull();

    fireEvent.click(close as HTMLElement);

    expect(state.firstBatchResult).toBeNull();
    // The store field drives visibility — the next render hides the bar.
    expect(container.querySelector('.first-batch-result-bar')).toBeNull();
  });
});
