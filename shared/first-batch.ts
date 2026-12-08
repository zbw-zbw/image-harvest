// One-shot gate for the first-batch result card (ux-review 12-07 #10).
//
// The card reports what the first successful batch produced ("Saved 12
// images in 3s") — the completion state the first-day funnel never had,
// on the install cohort where 83.4% of trials go idle after day 1. It is
// valuable exactly once per install; afterwards it is chrome, so the flag
// sticks forever instead of re-arming per day or per panel session.
//
// Fails closed (returns false) on storage errors — purely additive UI, and
// showing it twice is worse than not showing it at all.
const STORAGE_KEY_FIRST_BATCH_RESULT = '_first_batch_result_shown';

export async function claimFirstBatchResult(): Promise<boolean> {
  try {
    const data = await chrome.storage.local.get(STORAGE_KEY_FIRST_BATCH_RESULT);
    if (data[STORAGE_KEY_FIRST_BATCH_RESULT]) return false;
    await chrome.storage.local.set({ [STORAGE_KEY_FIRST_BATCH_RESULT]: Date.now() });
    return true;
  } catch {
    return false;
  }
}
