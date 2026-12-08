// Tests for sidepanel/components/UpgradeWallBar.tsx — the inline bar that
// replaces the old toast+modal dead ends for free users (v1.2.21):
//   - ZIP over MAX_ZIP_IMAGES: offer "save first N" / "get all"
//   - Deep scan allowance spent: offer the upgrade only
//
// Scope:
//   - Renders nothing while both walls are null
//   - ZIP: message carries the cap and the requested count
//   - ZIP: "save first N" downloads the pre-sliced images and clears the wall
//   - ZIP: "get all" opens the upgrade modal with the full count and clears it
//   - Quota: message carries the daily limit; CTA opens the deep-scan modal
//   - Close clears whichever wall is showing without side effects
//
// Out of scope: the blocks themselves (tests/sidepanel-actions.test.tsx and
// tests/init-deep-scan*.test.ts) and the ZIP pipeline.
//
// Strategy: mock shared/telemetry, sidepanel/actions and sidepanel/settings
// (the real settings module drags the whole chrome-API surface into jsdom);
// drive the real store by direct assignment, same pattern as the other
// banner tests.
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/preact';
import type { ImageItem } from '../shared/types';

const mockTrack = vi.fn(() => Promise.resolve());
const mockDownloadSelectedAsZip = vi.fn(() => Promise.resolve());
const mockShowProUpgradeModal = vi.fn();

vi.mock('../shared/telemetry', () => ({
  track: mockTrack,
}));
vi.mock('../sidepanel/actions', () => ({
  downloadSelectedAsZip: mockDownloadSelectedAsZip,
}));
vi.mock('../sidepanel/settings', () => ({
  showProUpgradeModal: mockShowProUpgradeModal,
}));

import { state } from '../sidepanel/state';
import { EVENTS } from '../shared/telemetry-events';

let UpgradeWallBar: (typeof import('../sidepanel/components/UpgradeWallBar'))['UpgradeWallBar'];

beforeAll(async () => {
  ({ UpgradeWallBar } = await import('../sidepanel/components/UpgradeWallBar'));
});

function img(id: string): ImageItem {
  return { url: `https://example.com/${id}.png`, id } as ImageItem;
}

function resetState(): void {
  state.zipWall = null;
  state.quotaWall = null;
}

beforeEach(() => {
  vi.clearAllMocks();
  resetState();
});

afterEach(() => {
  cleanup();
  resetState();
});

describe('<UpgradeWallBar>', () => {
  it('renders nothing while no wall is set', () => {
    const { container } = render(<UpgradeWallBar />);
    expect(container.querySelector('.upgrade-wall-bar')).toBeNull();
    expect(mockTrack).not.toHaveBeenCalled();
  });

  describe('ZIP wall', () => {
    it('renders the cap and the requested count once the wall is set', () => {
      state.zipWall = { count: 120, max: 30, images: [img('a'), img('b')] };
      const { container } = render(<UpgradeWallBar />);
      expect(container.querySelector('.upgrade-wall-bar')).not.toBeNull();
      expect(container.textContent).toContain('30');
      expect(container.textContent).toContain('120');
    });

    it('"save first N" downloads the pre-sliced images and clears the wall', () => {
      const images = [img('a'), img('b')];
      state.zipWall = { count: 120, max: 30, images };
      const { container } = render(<UpgradeWallBar />);

      fireEvent.click(container.querySelector('#btn-upgrade-wall-partial') as HTMLElement);

      expect(mockTrack).toHaveBeenCalledWith(EVENTS.UPGRADE_WALL_ACTION, {
        action: 'partial',
        kind: 'zip',
        count: 120,
      });
      // null target format = keep originals; the image array is the slice the
      // free plan already allows, so the second call cannot hit the wall again.
      expect(mockDownloadSelectedAsZip).toHaveBeenCalledWith(null, images);
      expect(state.zipWall).toBeNull();
      expect(container.querySelector('.upgrade-wall-bar')).toBeNull();
    });

    it('"get all" opens the upgrade modal with the full count and clears the wall', () => {
      state.zipWall = { count: 120, max: 30, images: [img('a')] };
      const { container } = render(<UpgradeWallBar />);

      fireEvent.click(container.querySelector('#btn-upgrade-wall-zip') as HTMLElement);

      expect(mockTrack).toHaveBeenCalledWith(EVENTS.UPGRADE_WALL_ACTION, {
        action: 'upgrade',
        kind: 'zip',
        count: 120,
      });
      expect(mockShowProUpgradeModal).toHaveBeenCalledWith('batch_zip', 120);
      expect(mockDownloadSelectedAsZip).not.toHaveBeenCalled();
      expect(state.zipWall).toBeNull();
    });

    it('close clears the wall without downloading or opening the modal', () => {
      state.zipWall = { count: 120, max: 30, images: [img('a')] };
      const { container } = render(<UpgradeWallBar />);

      fireEvent.click(container.querySelector('.upgrade-wall-close') as HTMLElement);

      expect(mockTrack).toHaveBeenCalledWith(EVENTS.UPGRADE_WALL_ACTION, {
        action: 'dismiss',
        kind: 'zip',
        count: 120,
      });
      expect(mockDownloadSelectedAsZip).not.toHaveBeenCalled();
      expect(mockShowProUpgradeModal).not.toHaveBeenCalled();
      expect(state.zipWall).toBeNull();
      expect(container.querySelector('.upgrade-wall-bar')).toBeNull();
    });
  });

  describe('quota wall', () => {
    it('renders the daily limit once the allowance is spent', () => {
      state.quotaWall = { feature: 'deep_scan', limit: 3 };
      const { container } = render(<UpgradeWallBar />);
      expect(container.querySelector('.upgrade-wall-bar')).not.toBeNull();
      expect(container.textContent).toContain('3');
      expect(container.querySelector('#btn-upgrade-wall-quota')).not.toBeNull();
      expect(container.querySelector('#btn-upgrade-wall-partial')).toBeNull();
    });

    it('the CTA opens the deep-scan modal and clears the wall', () => {
      state.quotaWall = { feature: 'deep_scan', limit: 3 };
      const { container } = render(<UpgradeWallBar />);

      fireEvent.click(container.querySelector('#btn-upgrade-wall-quota') as HTMLElement);

      expect(mockTrack).toHaveBeenCalledWith(EVENTS.UPGRADE_WALL_ACTION, {
        action: 'quota_upgrade',
        kind: 'quota',
      });
      expect(mockShowProUpgradeModal).toHaveBeenCalledWith('deep_scan');
      expect(mockDownloadSelectedAsZip).not.toHaveBeenCalled();
      expect(state.quotaWall).toBeNull();
      expect(container.querySelector('.upgrade-wall-bar')).toBeNull();
    });

    it('close reports the quota kind and no count', () => {
      state.quotaWall = { feature: 'deep_scan', limit: 3 };
      const { container } = render(<UpgradeWallBar />);

      fireEvent.click(container.querySelector('.upgrade-wall-close') as HTMLElement);

      expect(mockTrack).toHaveBeenCalledWith(EVENTS.UPGRADE_WALL_ACTION, {
        action: 'dismiss',
        kind: 'quota',
      });
      expect(mockShowProUpgradeModal).not.toHaveBeenCalled();
      expect(state.quotaWall).toBeNull();
    });
  });
});
