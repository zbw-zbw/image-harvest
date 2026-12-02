// Unit test for handleTabUpdated (sidepanel/tab-lifecycle.ts): navigating to a
// new page inside the same tab must void the previous deep-scan verdict, so
// the empty state offers "Deep scan" again instead of the post-deep-scan copy.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { installChromeMock, uninstallChromeApiMock } from './_helpers/chromeApiMock';

// Mock every transitive import that pulls in DOM/chrome side effects; the
// handler itself only touches state, the tab cache and the loading UI.
vi.mock('virtua', () => ({ Virtualizer: vi.fn() }));
vi.mock('../sidepanel/scan', () => ({ fetchImages: vi.fn(), processImageExtras: vi.fn() }));
vi.mock('../sidepanel/filter', () => ({ applyFilters: vi.fn(), refreshVisibility: vi.fn() }));
vi.mock('../sidepanel/actions', () => ({ updateSelectionUI: vi.fn() }));
vi.mock('../sidepanel/render', () => ({ renderImages: vi.fn() }));
const uiMocks = vi.hoisted(() => ({
  showLoading: vi.fn(),
  hideLoading: vi.fn(),
  showRestricted: vi.fn(),
  hideRestricted: vi.fn(),
  checkNarrowMode: vi.fn(),
}));
vi.mock('../sidepanel/ui', () => uiMocks);
vi.mock('../sidepanel/message', () => ({ cancelDiscoveredToast: vi.fn() }));
vi.mock('../sidepanel/injected-items', () => ({ restoreInjectedItems: vi.fn() }));
vi.mock('../shared/storage', () => ({
  clearTabImageCache: vi.fn(),
  getTabImageCache: vi.fn().mockResolvedValue(null),
  saveTabImageCache: vi.fn(),
}));
vi.mock('../shared/ai-tags-store', () => ({ loadAiTagsMap: vi.fn().mockResolvedValue({}) }));

import { state } from '../sidepanel/state';
import { handleTabUpdated, resetTabSwitchGraceForTest } from '../sidepanel/tab-lifecycle';
import { fetchImages } from '../sidepanel/scan';

const TAB = { id: 1, url: 'https://example.com/next', active: true } as chrome.tabs.Tab;

describe('handleTabUpdated — same-tab navigation', () => {
  beforeEach(() => {
    installChromeMock();
    resetTabSwitchGraceForTest();
    state.currentTabId = 1;
    state.isInitialized = true;
    state.isFetching = false;
    state.deepScannedTabId = 1;
    state.tabCache.clear();
    uiMocks.showLoading.mockClear();
    vi.mocked(fetchImages).mockClear();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    uninstallChromeApiMock();
    state.deepScannedTabId = null;
    state.currentTabId = null;
    state.isInitialized = false;
  });

  it('clears deepScannedTabId when the rescan actually starts', async () => {
    handleTabUpdated(1, { url: TAB.url }, TAB);

    // Debounce window: the old page is still on screen, keep its verdict.
    expect(state.deepScannedTabId).toBe(1);
    expect(uiMocks.showLoading).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(800);

    expect(state.deepScannedTabId).toBeNull();
    expect(fetchImages).toHaveBeenCalledWith(1);
  });
});
