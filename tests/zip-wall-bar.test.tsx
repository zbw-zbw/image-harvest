// Tests for sidepanel/components/ZipWallBar.tsx — the inline card that
// replaces the old toast+modal dead end when a free user asks to ZIP more
// than MAX_ZIP_IMAGES (v1.2.21).
//
// Scope:
//   - Renders nothing while state.zipWall is null
//   - Message carries both the cap and the requested count
//   - "Save first N" downloads the pre-sliced images and clears the wall
//   - "Get all" opens the upgrade modal with the full count and clears it
//   - Close clears the wall without side effects
//
// Out of scope: the block itself (tests/sidepanel-actions.test.tsx) and the
// ZIP pipeline.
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

let ZipWallBar: (typeof import('../sidepanel/components/ZipWallBar'))['ZipWallBar'];

beforeAll(async () => {
  ({ ZipWallBar } = await import('../sidepanel/components/ZipWallBar'));
});

function img(id: string): ImageItem {
  return { url: `https://example.com/${id}.png`, id } as ImageItem;
}

function resetState(): void {
  state.zipWall = null;
}

beforeEach(() => {
  vi.clearAllMocks();
  resetState();
});

afterEach(() => {
  cleanup();
  resetState();
});

describe('<ZipWallBar>', () => {
  it('renders nothing while no ZIP request has been blocked', () => {
    const { container } = render(<ZipWallBar />);
    expect(container.querySelector('.zip-wall-bar')).toBeNull();
    expect(mockTrack).not.toHaveBeenCalled();
  });

  it('renders the cap and the requested count once the wall is set', () => {
    state.zipWall = { count: 120, max: 30, images: [img('a'), img('b')] };
    const { container } = render(<ZipWallBar />);
    expect(container.querySelector('.zip-wall-bar')).not.toBeNull();
    expect(container.textContent).toContain('30');
    expect(container.textContent).toContain('120');
  });

  it('"save first N" downloads the pre-sliced images and clears the wall', () => {
    const images = [img('a'), img('b')];
    state.zipWall = { count: 120, max: 30, images };
    const { container } = render(<ZipWallBar />);

    fireEvent.click(container.querySelector('#btn-zip-wall-partial') as HTMLElement);

    expect(mockTrack).toHaveBeenCalledWith(EVENTS.ZIP_WALL_ACTION, {
      action: 'partial',
      count: 120,
    });
    // null target format = keep originals; the image array is the slice the
    // free plan already allows, so the second call cannot hit the wall again.
    expect(mockDownloadSelectedAsZip).toHaveBeenCalledWith(null, images);
    expect(state.zipWall).toBeNull();
    expect(container.querySelector('.zip-wall-bar')).toBeNull();
  });

  it('"get all" opens the upgrade modal with the full count and clears the wall', () => {
    state.zipWall = { count: 120, max: 30, images: [img('a')] };
    const { container } = render(<ZipWallBar />);

    fireEvent.click(container.querySelector('#btn-zip-wall-upgrade') as HTMLElement);

    expect(mockTrack).toHaveBeenCalledWith(EVENTS.ZIP_WALL_ACTION, {
      action: 'upgrade',
      count: 120,
    });
    expect(mockShowProUpgradeModal).toHaveBeenCalledWith('batch_zip', 120);
    expect(mockDownloadSelectedAsZip).not.toHaveBeenCalled();
    expect(state.zipWall).toBeNull();
  });

  it('close clears the wall without downloading or opening the modal', () => {
    state.zipWall = { count: 120, max: 30, images: [img('a')] };
    const { container } = render(<ZipWallBar />);

    fireEvent.click(container.querySelector('.zip-wall-close') as HTMLElement);

    expect(mockTrack).toHaveBeenCalledWith(EVENTS.ZIP_WALL_ACTION, {
      action: 'dismiss',
      count: 120,
    });
    expect(mockDownloadSelectedAsZip).not.toHaveBeenCalled();
    expect(mockShowProUpgradeModal).not.toHaveBeenCalled();
    expect(state.zipWall).toBeNull();
    expect(container.querySelector('.zip-wall-bar')).toBeNull();
  });
});
