//
// Inline wall bar (v1.2.21). Free users hit two blocks that used to be
// modal-or-nothing:
//   - ZIP over MAX_ZIP_IMAGES: a toast plus the upgrade modal, so every
//     image they had just selected was lost.
//   - Deep scan with the daily allowance spent: the modal opened on a
//     button that promises more images, which reads as a bait-and-switch.
// Both now land here, next to the toolbar, with a real next step.
//
// Visibility is derived from `state.zipWall` / `state.quotaWall`, set in
// actions.ts and init.ts, and cleared on any bar action plus on tab switch
// and at the start of every scan (scan.ts / tab-lifecycle.ts). Impression
// events fire at set time, not on render, so a remount cannot
// double-count.
import { t } from '../../shared/i18n';
import { track } from '../../shared/telemetry';
import { EVENTS } from '../../shared/telemetry-events';
import { state } from '../state';
import { showProUpgradeModal } from '../settings';
import { downloadSelectedAsZip } from '../actions';
import { useStoreSelector } from './storeHook';

export function UpgradeWallBar() {
  const zipWall = useStoreSelector((s) => s.zipWall);
  const quotaWall = useStoreSelector((s) => s.quotaWall);

  function dismiss(): void {
    state.zipWall = null;
    state.quotaWall = null;
  }

  function handleZipUpgrade(): void {
    const w = state.zipWall;
    if (!w) return;
    void track(EVENTS.UPGRADE_WALL_ACTION, { action: 'upgrade', kind: 'zip', count: w.count });
    dismiss();
    showProUpgradeModal('batch_zip', w.count);
  }

  function handleZipPartial(): void {
    const w = state.zipWall;
    if (!w) return;
    void track(EVENTS.UPGRADE_WALL_ACTION, { action: 'partial', kind: 'zip', count: w.count });
    // Clear before the download starts so the bar cannot be clicked twice
    // while the ZIP is being built.
    dismiss();
    // `w.images` is the slice the free plan already allows, so this call
    // cannot hit the wall again.
    void downloadSelectedAsZip(null, w.images);
  }

  function handleQuotaUpgrade(): void {
    if (!state.quotaWall) return;
    void track(EVENTS.UPGRADE_WALL_ACTION, { action: 'quota_upgrade', kind: 'quota' });
    dismiss();
    showProUpgradeModal('deep_scan');
  }

  function handleDismiss(action: 'dismiss'): void {
    const count = state.zipWall?.count;
    void track(EVENTS.UPGRADE_WALL_ACTION, {
      action,
      kind: state.zipWall ? 'zip' : 'quota',
      ...(count == null ? {} : { count }),
    });
    dismiss();
  }

  if (!zipWall && !quotaWall) return null;

  return (
    <div id="upgrade-wall-bar" class="upgrade-wall-bar" role="region">
      <span class="upgrade-wall-icon" aria-hidden="true">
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
      <span class="upgrade-wall-text">
        {zipWall
          ? t('zip_wall_message', { max: zipWall.max, count: zipWall.count })
          : t('wall_quota_message', { limit: quotaWall?.limit ?? 0 })}
      </span>
      <button
        type="button"
        class="upgrade-wall-close icon-btn"
        title={t('common_dismiss')}
        aria-label={t('common_dismiss')}
        onClick={() => handleDismiss('dismiss')}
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
      <div class="upgrade-wall-actions">
        {zipWall ? (
          <>
            <button
              id="btn-upgrade-wall-partial"
              type="button"
              class="btn btn-secondary btn-small"
              onClick={handleZipPartial}
            >
              {t('zip_wall_download_partial', { max: zipWall.max })}
            </button>
            <button
              id="btn-upgrade-wall-zip"
              type="button"
              class="btn btn-primary btn-small"
              onClick={handleZipUpgrade}
            >
              {t('zip_wall_upgrade', { count: zipWall.count })}
            </button>
          </>
        ) : (
          <button
            id="btn-upgrade-wall-quota"
            type="button"
            class="btn btn-primary btn-small"
            onClick={handleQuotaUpgrade}
          >
            {t('wall_quota_upgrade')}
          </button>
        )}
      </div>
    </div>
  );
}
