// Trial-expiry toolbar badge.
//
// Two phases, both non-panel channels:
//   - Final days of the trial (<= TRIAL_EXPIRY_WARNING_DAYS): a countdown
//     ("3d" / "2d" / "1d", amber). The in-panel warning needs the panel to
//     be open, and 83% of trial users never come back after day one
//     (ux-review 2026-12-07 #2: 19% reach against a 50% target).
//   - After expiry: "!" once per install. The sentinel is written when the
//     badge lights; sidepanel/init.ts already clears the badge text on every
//     panel open. A later refresh must not re-light it, otherwise the badge
//     would measure service-worker wakes rather than reach.
//
// The countdown is throttled to one light per UTC day (same throttle shape
// as maybeReportTrialExpiryWarning): it is a countdown, not a nag, and the
// day key doubles as the "we lit this" record for the clear branches.
//
// The global badge slot is shared with the install nudge ("1", set in
// background/index.ts onInstalled). Every "nothing to say" branch therefore
// returns noop instead of clearing: only a badge this module lit may be
// cleared.

import { LICENSE_STATUS } from '../shared/constants';
import { getLicenseData } from '../shared/license';
import { TRIAL_EXPIRY_WARNING_DAYS } from '../shared/trial';
import { track } from '../shared/telemetry';
import { EVENTS } from '../shared/telemetry-events';
import type { LicenseData } from '../shared/types';

export const TRIAL_BADGE_TEXT = '!';
export const TRIAL_BADGE_COLOR = '#2a8323';
// Amber separates the countdown from the green install nudge ("1").
export const TRIAL_BADGE_SOON_COLOR = '#f59e0b';

const STORAGE_KEY_TRIAL_BADGE_SHOWN = '_trial_badge_shown_at';
const STORAGE_KEY_TRIAL_BADGE_DAY = '_trial_badge_day';
const DAY_MS = 24 * 60 * 60 * 1000;

export interface TrialBadgeInput {
  trialExpired: boolean;
  hasPaidLicense: boolean;
  alreadyLit: boolean;
}

export type TrialBadgeAction = 'set' | 'clear' | 'noop';

/**
 * Pure decision table — kept separate from chrome/storage so the rules can be
 * read and tested without any IO.
 */
export function decideTrialBadge(input: TrialBadgeInput): TrialBadgeAction {
  if (input.hasPaidLicense) return input.alreadyLit ? 'clear' : 'noop';
  if (!input.trialExpired || input.alreadyLit) return 'noop';
  return 'set';
}

export interface PreExpiryBadgeInput {
  /** Whole days until an active trial expires; null when not an active trial. */
  daysLeft: number | null;
  /** UTC date (YYYY-MM-DD) the countdown was last lit, null if never. */
  lastLitDay: string | null;
  today: string;
  hasPaidLicense: boolean;
}

/**
 * Pure decision table for the pre-expiry countdown — same IO-free contract
 * as decideTrialBadge above.
 */
export function decidePreExpiryBadge(input: PreExpiryBadgeInput): TrialBadgeAction {
  if (input.hasPaidLicense) return input.lastLitDay ? 'clear' : 'noop';
  if (input.daysLeft == null || input.daysLeft < 1) return 'noop';
  // Trial extended server-side (support gesture) — drop the stale countdown.
  if (input.daysLeft > TRIAL_EXPIRY_WARNING_DAYS) return input.lastLitDay ? 'clear' : 'noop';
  if (input.lastLitDay === input.today) return 'noop';
  return 'set';
}

function utcDay(now: number): string {
  return new Date(now).toISOString().slice(0, 10);
}

function readBadgeState(license: LicenseData | null, now: number) {
  const isTrial = license?.plan === 'trial';
  const expiresAt = license?.expiresAt ?? 0;
  return {
    trialExpired: isTrial && expiresAt > 0 && expiresAt <= now,
    hasPaidLicense: Boolean(
      license?.licenseKey &&
      !isTrial &&
      license.status === LICENSE_STATUS.ACTIVE &&
      (!license.expiresAt || license.expiresAt > now)
    ),
    daysSinceExpiry:
      isTrial && expiresAt > 0 ? Math.max(1, Math.ceil((now - expiresAt) / DAY_MS)) : 0,
    daysLeft: isTrial && expiresAt > now ? Math.ceil((expiresAt - now) / DAY_MS) : null,
  };
}

async function readBadgeFlags(): Promise<{
  alreadyLit: boolean;
  lastLitDay: string | null;
} | null> {
  try {
    const data = await chrome.storage.local.get([
      STORAGE_KEY_TRIAL_BADGE_SHOWN,
      STORAGE_KEY_TRIAL_BADGE_DAY,
    ]);
    return {
      alreadyLit: Boolean(data[STORAGE_KEY_TRIAL_BADGE_SHOWN]),
      lastLitDay: (data[STORAGE_KEY_TRIAL_BADGE_DAY] as string | undefined) || null,
    };
  } catch {
    // Fail closed: unreadable storage means silence, never a possible repeat
    // nag. A later service-worker wake retries.
    return null;
  }
}

/**
 * Reconcile the toolbar badge with the current license state.
 *
 * Call from every place the license can lapse: SW startup, the 24h license
 * alarm, and the VALIDATE_LICENSE handler (where trial_expired is first
 * observed on the expiry day itself).
 */
export async function refreshTrialBadge(now = Date.now()): Promise<TrialBadgeAction> {
  let license: LicenseData | null = null;
  try {
    license = await getLicenseData();
  } catch {
    return 'noop';
  }

  const flags = await readBadgeFlags();
  if (!flags) return 'noop';

  const { trialExpired, hasPaidLicense, daysSinceExpiry, daysLeft } = readBadgeState(license, now);

  const expiredAction = decideTrialBadge({
    trialExpired,
    hasPaidLicense,
    alreadyLit: flags.alreadyLit,
  });
  if (expiredAction === 'clear') return clearBadge();
  if (expiredAction === 'set') {
    if (!(await writeBadge(TRIAL_BADGE_TEXT, TRIAL_BADGE_COLOR))) return 'noop';
    try {
      await chrome.storage.local.set({ [STORAGE_KEY_TRIAL_BADGE_SHOWN]: now });
    } catch {
      /* non-fatal — worst case the badge lights again on the next wake */
    }
    await track(EVENTS.TRIAL_BADGE_SHOWN, { daysSinceExpiry });
    return 'set';
  }

  const today = utcDay(now);
  const preExpiryAction = decidePreExpiryBadge({
    daysLeft,
    lastLitDay: flags.lastLitDay,
    today,
    hasPaidLicense,
  });
  if (preExpiryAction === 'clear') return clearBadge();
  if (preExpiryAction === 'noop' || daysLeft == null) return 'noop';

  if (!(await writeBadge(`${daysLeft}d`, TRIAL_BADGE_SOON_COLOR))) return 'noop';
  try {
    await chrome.storage.local.set({ [STORAGE_KEY_TRIAL_BADGE_DAY]: today });
  } catch {
    /* non-fatal — worst case the countdown lights again later today */
  }
  await track(EVENTS.TRIAL_BADGE_SHOWN, { daysRemaining: daysLeft });
  return 'set';
}

async function writeBadge(text: string, color: string): Promise<boolean> {
  try {
    await chrome.action.setBadgeText({ text });
  } catch {
    // Restricted profile or API unavailable — leave the sentinels untouched so
    // a later wake can retry.
    return false;
  }
  void chrome.action.setBadgeBackgroundColor({ color }).catch(() => {});
  return true;
}

async function clearBadge(): Promise<TrialBadgeAction> {
  try {
    await chrome.action.setBadgeText({ text: '' });
  } catch {
    return 'noop';
  }
  return 'clear';
}
