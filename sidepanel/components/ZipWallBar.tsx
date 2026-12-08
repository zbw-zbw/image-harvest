//
// Inline zip-wall bar (v1.2.21). A free user who asks to ZIP more than
// MAX_ZIP_IMAGES used to get a toast plus the upgrade modal and nothing
// else, so every image they had just selected was lost. This bar sits in
// the DownloadNudgeBar slot family and turns the block into a choice:
// save the first `max` images now, or upgrade to get all `count`.
//
// Visibility is derived from `state.zipWall`, set in actions.ts on a
// block and cleared here on any action, plus on tab switch and at the
// start of every scan (scan.ts / tab-lifecycle.ts). The impression event
// (ZIP_WALL_SHOWN) fires at set time, not on render, so a remount cannot
// double-count.
import { t } from '../../shared/i18n';
import { track } from '../../shared/telemetry';
import { EVENTS } from '../../shared/telemetry-events';
import { state } from '../state';
import { showProUpgradeModal } from '../settings';
import { downloadSelectedAsZip } from '../actions';
import { useStoreSelector } from './storeHook';

export function ZipWallBar() {
  const wall = useStoreSelector((s) => s.zipWall);

  function handleUpgrade(): void {
    const w = state.zipWall;
    if (!w) return;
    void track(EVENTS.ZIP_WALL_ACTION, { action: 'upgrade', count: w.count });
    state.zipWall = null;
    showProUpgradeModal('batch_zip', w.count);
  }

  function handlePartial(): void {
    const w = state.zipWall;
    if (!w) return;
    void track(EVENTS.ZIP_WALL_ACTION, { action: 'partial', count: w.count });
    // Clear before the download starts so the bar cannot be clicked twice
    // while the ZIP is being built.
    state.zipWall = null;
    // `w.images` is the slice the free plan already allows, so this call
    // cannot hit the wall again.
    void downloadSelectedAsZip(null, w.images);
  }

  function handleDismiss(): void {
    const w = state.zipWall;
    if (!w) return;
    void track(EVENTS.ZIP_WALL_ACTION, { action: 'dismiss', count: w.count });
    state.zipWall = null;
  }

  if (!wall) return null;

  return (
    <div id="zip-wall-bar" class="zip-wall-bar" role="region">
      <span class="zip-wall-icon" aria-hidden="true">
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      </span>
      <span class="zip-wall-text">
        {t('zip_wall_message', { max: wall.max, count: wall.count })}
      </span>
      <button
        type="button"
        class="zip-wall-close icon-btn"
        title={t('common_dismiss')}
        aria-label={t('common_dismiss')}
        onClick={handleDismiss}
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <path d="M18 6L6 18M6 6l12 12" />
        </svg>
      </button>
      <div class="zip-wall-actions">
        <button
          id="btn-zip-wall-partial"
          type="button"
          class="btn btn-secondary btn-small"
          onClick={handlePartial}
        >
          {t('zip_wall_download_partial', { max: wall.max })}
        </button>
        <button
          id="btn-zip-wall-upgrade"
          type="button"
          class="btn btn-primary btn-small"
          onClick={handleUpgrade}
        >
          {t('zip_wall_upgrade', { count: wall.count })}
        </button>
      </div>
    </div>
  );
}
