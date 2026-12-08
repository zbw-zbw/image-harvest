// Tests for background/trial-badge.ts — the toolbar badge that reaches the
// trial cohort who never reopen the side panel.
//
// Baseline this locks in (2026-11-26): 992 trial_expired events, but only 3
// side-panel expiry notices were ever shown. The badge is the only zero-cost
// channel that does not require the panel to be open. v1.2.21 (#2) extends it
// to the final TRIAL_EXPIRY_WARNING_DAYS days: a "3d" countdown, at most one
// light per UTC day.
//
// Contracts asserted here:
//   1. The post-expiry "!" stays one shot per install — repeated service-worker
//      wakes must not re-light what the panel already cleared.
//   2. The countdown lights once per UTC day inside the final window, and a
//      paid upgrade or a server-side trial extension clears it.
//   3. Nothing else ever touches the badge. The install nudge ("1", set in
//      background/index.ts onInstalled) shares the same global badge slot and
//      must not be stomped by a no-op refresh.

import { beforeEach, describe, expect, it, vi } from 'vitest';

const { mockGetLicenseData, mockTrack } = vi.hoisted(() => ({
  mockGetLicenseData: vi.fn(),
  mockTrack: vi.fn(),
}));

vi.mock('../shared/license', () => ({
  getLicenseData: mockGetLicenseData,
}));

vi.mock('../shared/telemetry', () => ({
  track: mockTrack,
}));

import {
  decidePreExpiryBadge,
  decideTrialBadge,
  refreshTrialBadge,
  TRIAL_BADGE_COLOR,
  TRIAL_BADGE_SOON_COLOR,
  TRIAL_BADGE_TEXT,
} from '../background/trial-badge';

// ── chrome stub ───────────────────────────────────────────────────────────

let store: Map<string, unknown>;
let setBadgeText: ReturnType<typeof vi.fn>;
let setBadgeBackgroundColor: ReturnType<typeof vi.fn>;
let storageGetImpl: (key: string | string[]) => Promise<Record<string, unknown>>;

beforeEach(() => {
  store = new Map();
  setBadgeText = vi.fn(() => Promise.resolve());
  setBadgeBackgroundColor = vi.fn(() => Promise.resolve());
  mockGetLicenseData.mockReset();
  mockTrack.mockReset();

  storageGetImpl = async (key) => {
    const keys = Array.isArray(key) ? key : [key];
    const out: Record<string, unknown> = {};
    for (const k of keys) out[k] = store.get(k);
    return out;
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (globalThis as any).chrome = {
    storage: {
      local: {
        get: vi.fn((key: string | string[]) => storageGetImpl(key)),
        set: vi.fn(async (patch: Record<string, unknown>) => {
          for (const [k, v] of Object.entries(patch)) store.set(k, v);
        }),
        remove: vi.fn(async (key: string) => {
          store.delete(key);
        }),
      },
    },
    action: { setBadgeText, setBadgeBackgroundColor },
  };
});

const DAY = 24 * 60 * 60 * 1000;

function license(plan: string, expiresAt: number) {
  return { licenseKey: 'key', status: 'active', plan, expiresAt, lastVerified: Date.now() };
}

function utcDay(now: number): string {
  return new Date(now).toISOString().slice(0, 10);
}

// ── decideTrialBadge (post-expiry phase) ──────────────────────────────────

describe('decideTrialBadge', () => {
  it('lights the badge for an expired trial that has never been lit', () => {
    expect(decideTrialBadge({ trialExpired: true, hasPaidLicense: false, alreadyLit: false })).toBe(
      'set'
    );
  });

  it('does not re-light a badge the panel already cleared', () => {
    expect(decideTrialBadge({ trialExpired: true, hasPaidLicense: false, alreadyLit: true })).toBe(
      'noop'
    );
  });

  it('leaves the badge alone while the trial is still running', () => {
    // The install nudge owns the slot here — clearing it would delete the
    // only install-time surface we have.
    expect(
      decideTrialBadge({ trialExpired: false, hasPaidLicense: false, alreadyLit: false })
    ).toBe('noop');
  });

  it('clears a lit badge once a paid license shows up', () => {
    expect(decideTrialBadge({ trialExpired: true, hasPaidLicense: true, alreadyLit: true })).toBe(
      'clear'
    );
  });

  it('does nothing for a paid user who never saw the badge', () => {
    expect(decideTrialBadge({ trialExpired: false, hasPaidLicense: true, alreadyLit: false })).toBe(
      'noop'
    );
  });
});

// ── decidePreExpiryBadge (countdown phase) ────────────────────────────────

describe('decidePreExpiryBadge', () => {
  const today = '2026-12-08';

  it('lights a countdown inside the final window, once per day', () => {
    expect(
      decidePreExpiryBadge({ daysLeft: 3, lastLitDay: null, today, hasPaidLicense: false })
    ).toBe('set');
    expect(
      decidePreExpiryBadge({ daysLeft: 3, lastLitDay: '2026-12-07', today, hasPaidLicense: false })
    ).toBe('set');
  });

  it('stays quiet on the same UTC day', () => {
    expect(
      decidePreExpiryBadge({ daysLeft: 2, lastLitDay: today, today, hasPaidLicense: false })
    ).toBe('noop');
  });

  it('stays quiet outside the window while nothing was ever lit', () => {
    expect(
      decidePreExpiryBadge({ daysLeft: 6, lastLitDay: null, today, hasPaidLicense: false })
    ).toBe('noop');
  });

  it('clears a stale countdown after a server-side trial extension', () => {
    expect(
      decidePreExpiryBadge({ daysLeft: 6, lastLitDay: '2026-12-01', today, hasPaidLicense: false })
    ).toBe('clear');
  });

  it('clears a lit countdown once a paid license shows up', () => {
    expect(
      decidePreExpiryBadge({
        daysLeft: null,
        lastLitDay: '2026-12-01',
        today,
        hasPaidLicense: true,
      })
    ).toBe('clear');
  });

  it('does nothing for non-trial licenses that never lit a countdown', () => {
    expect(
      decidePreExpiryBadge({ daysLeft: null, lastLitDay: null, today, hasPaidLicense: false })
    ).toBe('noop');
  });
});

// ── refreshTrialBadge ─────────────────────────────────────────────────────

describe('refreshTrialBadge', () => {
  it('sets the badge, records the sentinel, and reports reach', async () => {
    // Pin `now`: daysSinceExpiry is Math.ceil(elapsed / DAY), so letting the
    // test clock drift even 1 ms past the boundary flips 2 to 3.
    const expiresAt = Date.now() - 2 * DAY;
    mockGetLicenseData.mockResolvedValue(license('trial', expiresAt));

    await expect(refreshTrialBadge(expiresAt + 2 * DAY)).resolves.toBe('set');

    expect(setBadgeText).toHaveBeenCalledWith({ text: TRIAL_BADGE_TEXT });
    expect(setBadgeBackgroundColor).toHaveBeenCalledWith({ color: TRIAL_BADGE_COLOR });
    expect(store.get('_trial_badge_shown_at')).toEqual(expect.any(Number));
    expect(mockTrack).toHaveBeenCalledWith('trial_badge_shown', {
      daysSinceExpiry: 2,
    });
  });

  it('is idempotent across service-worker wakes', async () => {
    mockGetLicenseData.mockResolvedValue(license('trial', Date.now() - DAY));

    await refreshTrialBadge();
    setBadgeText.mockClear();
    await expect(refreshTrialBadge()).resolves.toBe('noop');

    expect(setBadgeText).not.toHaveBeenCalled();
  });

  it('never touches the badge for an active trial outside the final window', async () => {
    mockGetLicenseData.mockResolvedValue(license('trial', Date.now() + 6 * DAY));

    await expect(refreshTrialBadge()).resolves.toBe('noop');
    expect(setBadgeText).not.toHaveBeenCalled();
  });

  it('lights the countdown inside the final window and reports days remaining', async () => {
    const now = Date.now();
    mockGetLicenseData.mockResolvedValue(license('trial', now + 3 * DAY));

    await expect(refreshTrialBadge(now)).resolves.toBe('set');

    expect(setBadgeText).toHaveBeenCalledWith({ text: '3d' });
    expect(setBadgeBackgroundColor).toHaveBeenCalledWith({ color: TRIAL_BADGE_SOON_COLOR });
    expect(store.get('_trial_badge_day')).toBe(utcDay(now));
    expect(mockTrack).toHaveBeenCalledWith('trial_badge_shown', { daysRemaining: 3 });
  });

  it('does not re-light the countdown on the same UTC day', async () => {
    const now = Date.now();
    mockGetLicenseData.mockResolvedValue(license('trial', now + 2 * DAY));

    await refreshTrialBadge(now);
    setBadgeText.mockClear();
    await expect(refreshTrialBadge(now)).resolves.toBe('noop');

    expect(setBadgeText).not.toHaveBeenCalled();
  });

  it('drops the countdown by one day on the next UTC day', async () => {
    const now = Date.now();
    const expiresAt = now + 3 * DAY;
    mockGetLicenseData.mockResolvedValue(license('trial', expiresAt));

    await refreshTrialBadge(now);
    setBadgeText.mockClear();
    await expect(refreshTrialBadge(now + DAY)).resolves.toBe('set');

    expect(setBadgeText).toHaveBeenCalledWith({ text: '2d' });
  });

  it('clears a lit countdown after the buyer upgrades to lifetime', async () => {
    const now = Date.now();
    mockGetLicenseData.mockResolvedValue(license('trial', now + 2 * DAY));
    await refreshTrialBadge(now);

    setBadgeText.mockClear();
    mockGetLicenseData.mockResolvedValue(license('lifetime', 0));

    await expect(refreshTrialBadge(now + DAY)).resolves.toBe('clear');
    expect(setBadgeText).toHaveBeenCalledWith({ text: '' });
  });

  it('clears a lit badge after an expired trial upgrades to lifetime', async () => {
    mockGetLicenseData.mockResolvedValue(license('trial', Date.now() - DAY));
    await refreshTrialBadge();

    setBadgeText.mockClear();
    mockGetLicenseData.mockResolvedValue(license('lifetime', 0));

    await expect(refreshTrialBadge()).resolves.toBe('clear');
    expect(setBadgeText).toHaveBeenCalledWith({ text: '' });
  });

  it('stays quiet when no license exists at all', async () => {
    mockGetLicenseData.mockResolvedValue(null);

    await expect(refreshTrialBadge()).resolves.toBe('noop');
    expect(setBadgeText).not.toHaveBeenCalled();
  });

  it('fails closed when storage is unreadable', async () => {
    mockGetLicenseData.mockResolvedValue(license('trial', Date.now() + 2 * DAY));
    storageGetImpl = async () => {
      throw new Error('storage unavailable');
    };

    await expect(refreshTrialBadge()).resolves.toBe('noop');
    expect(setBadgeText).not.toHaveBeenCalled();
  });
});
