// First-batch result card (v1.2.22, ux-review 12-07 #10).
//
// 83.4% of trials are only active on their first day: the install flow
// promises "grab every image", the first batch delivers it, and the panel
// then goes quiet — no completion state, so the win is easy to miss and the
// habit never forms. This strip lands in the slot the download nudge bar
// vacates (the nudge hides the moment a batch succeeds) and reports what
// the run produced: "Saved 12 images in 3s".
//
// Once per install, free + trial only — see claimAndShowFirstBatchResult in
// actions.ts. Impression telemetry fires at that trigger site, not here
// (same rule as TrialValueMomentBanner): the trigger is the accurate
// "actually shown" moment, and a failed render can never cost an event.
import { t } from '../../shared/i18n';
import { state } from '../state';
import { useStoreSelector } from './storeHook';

export function FirstBatchResultBar() {
  const result = useStoreSelector((s) => s.firstBatchResult);
  const visible = useStoreSelector(
    (s) => s.firstBatchResult !== null && s.uiScreen === 'images' && !s.zipWall && !s.quotaWall
  );

  if (!visible || !result) return null;

  return (
    <div id="first-batch-result-bar" class="first-batch-result-bar" role="status">
      <span class="first-batch-result-icon" aria-hidden="true">
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </span>
      <span class="first-batch-result-text">
        {t('first_batch_result_message', {
          count: String(result.count),
          seconds: String(result.seconds),
        })}
      </span>
      <button
        type="button"
        class="first-batch-result-close icon-btn"
        title={t('common_dismiss')}
        aria-label={t('common_dismiss')}
        onClick={() => {
          state.firstBatchResult = null;
        }}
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
    </div>
  );
}
