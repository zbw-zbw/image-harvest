// Message handling from background script and keyboard shortcuts

import { MESSAGE_TYPES } from '../shared/constants';
import { t } from '../shared/i18n';
import { consumeSelfReportedDownload } from '../shared/self-downloads';
import type { ImageItem } from '../shared/types';
import {
  downloadSelectedAsZip,
  hideDownloadDropdown,
  removeAllHighlightsOnPage,
  selectAll,
  toggleSelection,
} from './actions';
import { applyFilters } from './filter';
import { mergeContextItem, PENDING_CONTEXT_ITEMS_KEY } from './injected-items';
import { isWithinTabSwitchGrace } from './tab-lifecycle';
import { processImageExtras, updateScanProgress } from './scan';
import { renderImages } from './render';
import { applyProFeatureVisibility, closeAllFilterDropdowns, closeSettings } from './settings';
import { closeCollectionModal, closeDedupModal, closeMultiTabModal } from './pro-features';
import { elements, state } from './state';
import { hideProgress, showToast, updateFilterButtonLabels, updateProgress } from './ui';
import { generateId } from './utils';

// ============================================
// Debounced "new images discovered" toast
// ============================================
let discoveredToastCount = 0;
let discoveredToastTimer: ReturnType<typeof setTimeout> | null = null;
const DISCOVERED_TOAST_DEBOUNCE_MS = 1500;

export function showDiscoveredToastDebounced(addedCount: number): void {
  discoveredToastCount += addedCount;
  if (discoveredToastTimer) clearTimeout(discoveredToastTimer);
  discoveredToastTimer = setTimeout(() => {
    if (discoveredToastCount > 0) {
      showToast(t('toast_new_images_discovered', { count: discoveredToastCount }), 'info');
      discoveredToastCount = 0;
    }
    discoveredToastTimer = null;
  }, DISCOVERED_TOAST_DEBOUNCE_MS);
}

/**
 * Cancel any pending "new images discovered" debounce timer and reset the
 * accumulated count. Called during tab switches to prevent a stale toast
 * from the previous tab appearing on the new tab.
 */
export function cancelDiscoveredToast(): void {
  if (discoveredToastTimer) {
    clearTimeout(discoveredToastTimer);
    discoveredToastTimer = null;
  }
  discoveredToastCount = 0;
}

interface IncomingMessage {
  type?: string;
  fromTabId?: number;
  images?: ImageItem[];
  completed?: number;
  total?: number;
  current?: string;
  imageCount?: number;
  count?: number;
  /** chrome.downloads id — lets the echo of our own ZIP be recognised. */
  downloadId?: number;
  error?: string;
  success?: boolean;
  tabCount?: number;
  /** Context-menu injected item (v1.1.0 CONTEXT_ITEM_INJECTED). */
  item?: ImageItem;
}

// ============================================
// Message Handling
// ============================================
export function handleMessage(message: IncomingMessage): void {
  if (!message || !message.type) return;

  switch (message.type) {
    case MESSAGE_TYPES.IMAGES_DISCOVERED:
      // Ignore messages from a different tab — when the user switches tabs,
      // the previous tab's content script live monitoring may still send
      // discoveries that should not pollute the current tab's image list.
      if (message.fromTabId != null && message.fromTabId !== state.currentTabId) {
        break;
      }

      // Ignore during tab switching — the new tab's loadCurrentTab will
      // handle image loading from cache or a fresh scan.
      if (state.isTabSwitching) {
        break;
      }

      // Grace period after a tab switch: isTabSwitching resets in the
      // finally block, but content script live monitoring or background
      // may still broadcast IMAGES_DISCOVERED shortly after. Suppress
      // these to prevent "new images discovered" toasts on cached tabs.
      if (isWithinTabSwitchGrace()) {
        break;
      }

      // During silent rescan, fetch-only, or multi-tab extraction, ignore
      // discoveries entirely — the final response is the authoritative result.
      if (
        state.isSilentScanning ||
        (state.isFetching && !state.isScanning) ||
        state.isMultiTabExtracting
      ) {
        break;
      }

      // During an active scan, buffer discovered images AND update the scan
      // overlay in real-time so the user sees incremental progress (count +
      // URL). Only render images into the grid up to the skeleton card limit
      // to avoid constant re-rendering flicker on image-heavy pages.
      if (state.isScanning && message.images) {
        const newImgs = message.images.map(
          (img) =>
            ({
              ...img,
              id: img.id || generateId(img.url),
              colors: undefined,
              phash: null,
            }) as ImageItem
        );

        const prevCount = state.allImages.length;
        // O(existing + incoming) dedup — the old filter+find pair walked the
        // whole grid once per discovered image, which compounded badly on
        // image-heavy pages (batch arrival × growing allImages).
        const existingUrls = new Set(state.allImages.map((img) => img.url));
        const toAdd = newImgs.filter((ni) => !existingUrls.has(ni.url));
        if (toAdd.length > 0) {
          state.allImages = [...state.allImages, ...toAdd];
        }
        const addedCount = toAdd.length;

        state.scanDiscoveredCount += message.images.length;
        state.scanDiscoveredImages.push(...message.images);

        if (addedCount > 0) {
          // Always update scan overlay with real-time progress
          const lastUrl = newImgs[newImgs.length - 1]?.url || '';
          const truncatedUrl = lastUrl.length > 60 ? lastUrl.substring(0, 57) + '...' : lastUrl;
          // updateScanProgress already pushes current/total into the store;
          // the "found N images" copy lives directly on scanProgress so the
          // <ScanProgressOverlay> can derive the right string.
          updateScanProgress(state.allImages.length, 0, truncatedUrl);
          // Override the overlay's text by stuffing a non-zero "fake total"
          // would be misleading; instead encode the discovery message in the
          // title so it stays distinct from "scanning for images...".
          state.scanProgress = {
            ...state.scanProgress,
            title: t('status_found_images', { count: state.allImages.length }),
          };

          // Always keep the bottom status bar count in sync
          if (elements.foundCount) {
            elements.foundCount.textContent = String(state.allImages.length);
          }

          // Only incrementally render while we haven't filled the skeleton
          // slots yet. After that, stop re-rendering to avoid flicker —
          // the final complete render happens when the scan finishes.
          if (prevCount < state.scanSkeletonLimit) {
            applyFilters();
          }
        }
        break;
      }

      if (message.images && state.isInitialized) {
        // Live monitoring (only after init completes and no scan in progress)
        const newImgs = message.images.map(
          (img) =>
            ({
              ...img,
              id: img.id || generateId(img.url),
              colors: undefined,
              phash: null,
            }) as ImageItem
        );
        // Same Set-based dedup as the scan-discovery path above.
        const existingUrls = new Set(state.allImages.map((img) => img.url));
        const toAdd = newImgs.filter((ni) => !existingUrls.has(ni.url));
        const addedCount = toAdd.length;
        if (addedCount > 0) {
          state.allImages = [...state.allImages, ...toAdd];
          applyFilters();
          showDiscoveredToastDebounced(addedCount);
        }
      }
      break;

    case MESSAGE_TYPES.DOWNLOAD_PROGRESS:
      updateProgress(
        message.completed || 0,
        message.total || 0,
        message.current,
        message.imageCount
      );
      break;

    case MESSAGE_TYPES.DOWNLOAD_COMPLETE:
      hideProgress();
      // Batch ZIPs and collection exports toast their own count; the
      // background's count=1 echo would overwrite it.
      if (consumeSelfReportedDownload(message.downloadId)) break;
      showToast(t('toast_download_completed', { count: message.count ?? 0 }), 'success');
      break;

    case MESSAGE_TYPES.DOWNLOAD_ERROR:
      hideProgress();
      showToast(t('toast_download_failed') + (message.error ? ': ' + message.error : ''), 'error');
      break;

    case MESSAGE_TYPES.CLEAR_SELECTION:
      // User clicked overlay or pressed ESC on the page — clear selection in UI
      state.selectedImages.clear();
      renderImages({ skipScrollReset: true });
      // updateSelectionUI is called via clearSelection downstream; keep parity
      // with original code by directly invoking renderImages + selection sync
      // (see actions.clearSelection).
      break;

    case MESSAGE_TYPES.LICENSE_STATUS_CHANGED:
      // License status changed (activation, deactivation, periodic check)
      applyProFeatureVisibility();
      break;

    case MESSAGE_TYPES.MULTI_TAB_EXTRACT_COMPLETE:
      hideProgress();
      if (message.success && message.images) {
        const newImages = message.images.map(
          (img) =>
            ({
              ...img,
              id: img.id || generateId(img.url),
              colors: undefined,
              phash: null,
            }) as ImageItem
        );

        // Multi-tab results merge hundreds of images into a possibly
        // already-large grid — Set lookup keeps this linear.
        const existingUrls = new Set(state.allImages.map((img) => img.url));
        const toAdd = newImages.filter((newImg) => !existingUrls.has(newImg.url));
        if (toAdd.length > 0) {
          state.allImages = [...state.allImages, ...toAdd];
        }

        state.currentGroupMode = 'tab';
        if (elements.groupMode) (elements.groupMode as HTMLSelectElement).value = 'tab';
        document.querySelectorAll<HTMLElement>('[data-group-filter]').forEach((o) => {
          o.classList.toggle('active', o.dataset.groupFilter === 'tab');
        });
        updateFilterButtonLabels();

        applyFilters();
        closeMultiTabModal();
        showToast(
          t('toast_extraction_success', { images: newImages.length, tabs: message.tabCount ?? 0 }),
          'success'
        );

        processImageExtras(newImages);
      } else {
        showToast(t('toast_extraction_failed'), 'error');
      }
      break;

    case MESSAGE_TYPES.MULTI_TAB_EXTRACT_ERROR:
      hideProgress();
      showToast(t('toast_multitab_failed') + (message.error ? ': ' + message.error : ''), 'error');
      break;

    case MESSAGE_TYPES.BG_SCAN_LIMIT_EXCEEDED:
      showToast(t('toast_bg_scan_limit', { total: message.total ?? 0 }), 'info');
      break;

    // Right-click "extract image/linked image" (v1.1.0). Delivered live over
    // the UI port; the storage.session copy is cleared here because this
    // message is authoritative for anything queued earlier.
    case MESSAGE_TYPES.CONTEXT_ITEM_INJECTED: {
      void chrome.storage.session.remove(PENDING_CONTEXT_ITEMS_KEY).catch(() => {});
      if (message.error) {
        showToast(t('toast_gallery_resolve_failed'), 'error');
        break;
      }
      if (message.item) {
        if (mergeContextItem(message.item)) {
          showToast(t('toast_context_item_added'), 'success');
        } else {
          // URL-dedup hit: the image is already in the results. Staying
          // silent made the explicit right-click look like a no-op ("did
          // it work? nothing happened") — say so instead.
          showToast(t('toast_context_item_duplicate'), 'info');
        }
      }
      break;
    }
  }
}

// ============================================
// Keyboard Shortcuts
// ============================================
export function handleKeyDown(e: KeyboardEvent): void {
  if (e.key === 'Escape') {
    // Settings modal visibility is driven by store state — read it directly
    // instead of probing classList on a (now stale) cached ref.
    if (state.settingsModalState.open) {
      closeSettings();
      return;
    }
    // Modal visibility is now driven by store state — read it directly
    // instead of probing classList on cached (potentially stale) refs.
    if (state.dedupModalState.open) {
      closeDedupModal();
      return;
    }
    if (state.collectionModalState.open) {
      closeCollectionModal();
      return;
    }
    if (state.multitabModalState.open) {
      closeMultiTabModal();
      return;
    }
    hideDownloadDropdown();
    closeAllFilterDropdowns();
    // Only remove page highlights — preserve selection state and scroll
    // position. ESC is just exiting the page highlight view, not
    // deselecting images in the list.
    removeAllHighlightsOnPage();
    return;
  }

  // Don't handle shortcuts when typing in inputs
  const target = e.target as HTMLElement | null;
  if (
    target &&
    (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')
  )
    return;

  if ((e.ctrlKey || e.metaKey) && e.key === 'a') {
    e.preventDefault();
    selectAll();
  }

  if (e.key === 'Enter' && state.selectedImages.size > 0) {
    e.preventDefault();
    downloadSelectedAsZip(null);
  }

  // Plain-key shortcuts only — Ctrl/Cmd/Alt + letter belongs to the browser.
  if (e.ctrlKey || e.metaKey || e.altKey) return;

  if (e.key === 'j' || e.key === 'k') {
    e.preventDefault();
    focusAdjacentCard(e.key === 'j' ? 1 : -1);
    return;
  }

  if (e.key === ' ') {
    const target = e.target as HTMLElement | null;
    const card = target?.closest<HTMLElement>('.image-card');
    // Inner controls (checkbox, action buttons) keep their native Space.
    if (card?.dataset.id && !target?.closest('button, input, a, textarea, select')) {
      e.preventDefault();
      toggleSelection(card.dataset.id);
    }
    return;
  }

  if (e.key === '/') {
    e.preventDefault();
    // Same path as a toolbar click so the dropdown positioning stays in one
    // place; the click toggles, so skip it when the dropdown is already open.
    const dropdown = document.getElementById('filter-url');
    if (dropdown?.classList.contains('hidden')) {
      document.querySelector<HTMLElement>('.filter-btn[data-filter="url"]')?.click();
    }
    document.getElementById('filter-url-input')?.focus();
    return;
  }

  if (e.key === '?') {
    e.preventDefault();
    // Cheat sheet is lazy-loaded: only users who ask for it pay for it.
    void import('./components/ShortcutsHelp').then((m) => m.openShortcutsHelp());
  }
}

/**
 * Move focus to the next/previous rendered `.image-card` (j/k). Cards are
 * tabIndex=-1, so this is a roving focus outside the Tab order. With nothing
 * focused, j lands on the first card and k on the last.
 *
 * In list view with >VIRTUAL_THRESHOLD images virtua only mounts a window of
 * cards, so the neighbour may not exist yet: bring the edge card fully into
 * view so virtua mounts the next row, then focus the neighbour once it
 * exists (a couple of frames are enough; otherwise the next key press
 * continues from the edge).
 */
export function focusAdjacentCard(dir: 1 | -1): void {
  const cards = Array.from(document.querySelectorAll<HTMLElement>('.image-card'));
  if (cards.length === 0) return;
  const current = document.activeElement?.closest<HTMLElement>('.image-card') ?? null;
  const base =
    current && cards.includes(current) ? cards.indexOf(current) : dir === 1 ? -1 : cards.length;
  const next = cards[base + dir];
  if (next) {
    next.focus();
    next.scrollIntoView({ block: 'nearest' });
    return;
  }
  const edge = cards[base];
  edge.scrollIntoView({ block: dir === 1 ? 'end' : 'start' });
  const focusNeighbour = (retries: number): void => {
    const refreshed = Array.from(document.querySelectorAll<HTMLElement>('.image-card'));
    const neighbour = refreshed[refreshed.indexOf(edge) + dir];
    if (neighbour) neighbour.focus();
    else if (retries > 0) requestAnimationFrame(() => focusNeighbour(retries - 1));
  };
  requestAnimationFrame(() => focusNeighbour(2));
}
