// Tests for the partial-failure path of downloadSelectedAsZip (UX sprint #1).
//
// Scope:
//   - A partially failed batch raises a warning toast with a Retry action
//     instead of the success toast, and the ZIP carries _failed.txt with
//     the per-image reason.
//   - The Retry action re-runs the download with ONLY the failed images.
//   - A fully failed batch raises the error toast with the same Retry action.
//   - A clean batch keeps the plain completion toast (no action attached).
//
// Strategy: fake JSZip (records files), stub fetch + chrome.runtime IPC so
// the failing URL fails on both the CORS and the background path, and mock
// sidepanel/ui + telemetry so assertions target the showToast call contract.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ImageItem } from '../shared/types';

// Mocks referenced inside vi.mock factories must be hoisted too (the
// factories run during the hoisted import phase, before any const).
const uiMocks = vi.hoisted(() => ({
  showToast: vi.fn(),
  showProgress: vi.fn(),
  hideProgress: vi.fn(),
  updateProgress: vi.fn(),
}));

// Instances created by the fake JSZip below, so tests can inspect .files.
const zipHolder = vi.hoisted(() => ({ zips: [] as Array<{ files: Record<string, unknown> }> }));

vi.mock('jszip', () => {
  class FakeZip {
    files: Record<string, unknown> = {};
    constructor() {
      zipHolder.zips.push(this);
    }
    file(name: string, data: unknown): void {
      this.files[name] = data;
    }
    folder(): FakeZip {
      return this;
    }
    generateAsync(): Promise<Blob> {
      return Promise.resolve(new Blob(['zip']));
    }
  }
  return { default: FakeZip };
});
vi.mock('../sidepanel/render', () => ({ renderImages: vi.fn() }));
vi.mock('../sidepanel/settings', () => ({ showProUpgradeModal: vi.fn() }));
vi.mock('../sidepanel/ui', () => ({
  showToast: uiMocks.showToast,
  showProgress: uiMocks.showProgress,
  hideProgress: uiMocks.hideProgress,
  updateProgress: uiMocks.updateProgress,
  showConfirmDialog: vi.fn(),
}));
vi.mock('../shared/telemetry', () => ({ track: vi.fn(() => Promise.resolve()) }));
vi.mock('../shared/trial-pro-usage', () => ({ recordProFeatureUse: vi.fn() }));
vi.mock('../shared/paywall-state', () => ({ recordDownloads: vi.fn() }));
vi.mock('../shared/rating-prompt-state', () => ({ recordDownloadForRating: vi.fn() }));
vi.mock('../shared/self-downloads', () => ({ markSelfReportedDownload: vi.fn() }));

import { downloadSelectedAsZip } from '../sidepanel/actions';
import { state, store } from '../sidepanel/state';
import { t } from '../shared/i18n';
import { MESSAGE_TYPES } from '../shared/constants';
import { track } from '../shared/telemetry';
import { EVENTS } from '../shared/telemetry-events';

const BAD_URL = 'https://example.com/bad.png';
const GOOD_URL = 'https://example.com/good.png';

interface FakeChrome {
  tabs: { query: ReturnType<typeof vi.fn> };
  downloads: { download: ReturnType<typeof vi.fn> };
  runtime: { sendMessage: ReturnType<typeof vi.fn>; lastError?: { message: string } };
  storage: { local: { get: ReturnType<typeof vi.fn>; set: ReturnType<typeof vi.fn> } };
}

function installChrome(): FakeChrome {
  // One backing object per test: the first-batch claim writes here and every
  // later read in the same test sees it.
  const storageBacking: Record<string, unknown> = {};
  const stub: FakeChrome = {
    tabs: {
      query: vi.fn().mockResolvedValue([{ title: 'Page', url: 'https://example.com/page' }]),
    },
    downloads: {
      download: vi.fn().mockResolvedValue(1),
    },
    storage: {
      local: {
        get: vi.fn(async (key: string) =>
          key in storageBacking ? { [key]: storageBacking[key] } : {}
        ),
        set: vi.fn(async (patch: Record<string, unknown>) => {
          Object.assign(storageBacking, patch);
        }),
      },
    },
    runtime: {
      sendMessage: vi.fn((message, callback) => {
        if (message.type === MESSAGE_TYPES.FETCH_IMAGE_DATA) {
          // Background fallback also fails — that is the reason the user sees.
          callback({ success: false, error: 'HTTP 404' });
        }
      }),
    },
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (globalThis as any).chrome = stub;
  return stub;
}

function installFetch(): ReturnType<typeof vi.fn> {
  const fetchMock = vi.fn((url: string) =>
    url === BAD_URL
      ? Promise.reject(new Error('Network error'))
      : Promise.resolve({
          ok: true,
          blob: () => Promise.resolve(new Blob(['img'])),
        })
  );
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  vi.stubGlobal('fetch', fetchMock as any);
  return fetchMock;
}

// Not implemented in jsdom; read-only statics, so defineProperty (same
// pattern as tests/sidepanel-collection-ui.test.tsx).
function installObjectUrl(): void {
  Object.defineProperty(URL, 'createObjectURL', {
    configurable: true,
    value: vi.fn(() => 'blob:fake'),
  });
  Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: vi.fn() });
}

function uninstallObjectUrl(): void {
  delete (URL as unknown as { createObjectURL?: unknown }).createObjectURL;
  delete (URL as unknown as { revokeObjectURL?: unknown }).revokeObjectURL;
}

function img(url: string): ImageItem {
  return { url, id: url, format: 'png', width: 100, height: 100 } as ImageItem;
}

let chromeStub: FakeChrome;
let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  store.reset();
  vi.clearAllMocks();
  zipHolder.zips.length = 0;
  chromeStub = installChrome();
  fetchMock = installFetch();
  installObjectUrl();
});

afterEach(() => {
  vi.unstubAllGlobals();
  uninstallObjectUrl();
  store.reset();
});

describe('downloadSelectedAsZip — partial failure', () => {
  it('warns with a Retry action and writes _failed.txt with reasons', async () => {
    await downloadSelectedAsZip(null, [img(GOOD_URL), img(BAD_URL)]);

    expect(uiMocks.showToast).toHaveBeenLastCalledWith(
      t('toast_download_partial', { count: 1, failed: 1 }),
      'warning',
      expect.objectContaining({ label: t('toast_retry_failed', { count: 1 }) })
    );
    expect(uiMocks.showToast).not.toHaveBeenCalledWith(
      t('toast_download_completed', { count: 1 }),
      'success'
    );

    const zipArg = chromeStub.downloads.download.mock.calls[0][0];
    expect(zipArg.filename).toContain('.zip');

    // One image entry plus the failure list, which carries the URL and the
    // reason from the background fallback path (last stop of the chain).
    const files = zipHolder.zips[0].files;
    expect(Object.keys(files)).toHaveLength(2);
    expect(files['_failed.txt']).toBe(`Failed to download:\n${BAD_URL}\n  HTTP 404`);
  });

  it('the Retry action re-downloads ONLY the failed images', async () => {
    await downloadSelectedAsZip(null, [img(GOOD_URL), img(BAD_URL)]);
    const action = uiMocks.showToast.mock.lastCall![2] as { label: string; onClick: () => void };

    fetchMock.mockClear();
    action.onClick();
    // onClick is fire-and-forget by contract (ToastAction), so wait for the
    // retry's own toast before asserting on it.
    await vi.waitFor(() => expect(uiMocks.showToast).toHaveBeenCalledTimes(2));

    const retriedUrls = fetchMock.mock.calls.map((c) => c[0]);
    expect(retriedUrls).toEqual([BAD_URL]);

    // Still failing → every item failed → error toast with another Retry.
    expect(uiMocks.showToast).toHaveBeenLastCalledWith(
      t('toast_download_all_failed'),
      'error',
      expect.objectContaining({ label: t('toast_retry_failed', { count: 1 }) })
    );
  });

  it('a fully failed batch raises the error toast with a Retry action', async () => {
    await downloadSelectedAsZip(null, [img(BAD_URL)]);

    expect(uiMocks.showToast).toHaveBeenLastCalledWith(
      t('toast_download_all_failed'),
      'error',
      expect.objectContaining({ label: t('toast_retry_failed', { count: 1 }) })
    );
  });

  it('a clean batch keeps the plain completion toast (no action)', async () => {
    await downloadSelectedAsZip(null, [img(GOOD_URL)]);

    expect(uiMocks.showToast).toHaveBeenLastCalledWith(
      t('toast_download_completed', { count: 1 }),
      'success'
    );
    expect(uiMocks.showToast.mock.lastCall).toHaveLength(2);
  });
});

describe('downloadSelectedAsZip — first-batch result card (#10)', () => {
  it('claims the card once, with the count and a 1s floor, and tracks the impression', async () => {
    await downloadSelectedAsZip(null, [img(GOOD_URL)]);

    expect(state.firstBatchResult).toMatchObject({ count: 1 });
    expect(state.firstBatchResult!.seconds).toBeGreaterThanOrEqual(1);
    expect(track).toHaveBeenCalledWith(
      EVENTS.FIRST_BATCH_RESULT_SHOWN,
      expect.objectContaining({ count: 1 })
    );

    // Once per install: a later batch in the same install must not re-show.
    store.reset();
    await downloadSelectedAsZip(null, [img(GOOD_URL)]);
    expect(state.firstBatchResult).toBeNull();
  });

  it('skips paid plans (no trial license in storage)', async () => {
    state.isProUser = true;

    await downloadSelectedAsZip(null, [img(GOOD_URL)]);

    expect(state.firstBatchResult).toBeNull();
    expect(track).not.toHaveBeenCalledWith(EVENTS.FIRST_BATCH_RESULT_SHOWN, expect.anything());
  });

  it('does not claim on a batch where every image failed', async () => {
    await downloadSelectedAsZip(null, [img(BAD_URL)]);

    expect(state.firstBatchResult).toBeNull();
    expect(track).not.toHaveBeenCalledWith(EVENTS.FIRST_BATCH_RESULT_SHOWN, expect.anything());
  });
});
