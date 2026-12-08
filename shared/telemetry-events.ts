// Telemetry event catalog — single source of truth for event names and the
// shape of their `props` payload.
//
// Why a separate file from shared/telemetry.ts?
//   - The SDK (telemetry.ts) is concerned with transport, batching, retry,
//     opt-in. It must stay small so it can be inlined into background and
//     content/sidepanel bundles without dragging the full event catalog
//     into every consumer.
//   - This module is the *catalog*: what events exist, and what props they
//     accept. Both the client (for type-safe `track()` calls) and the
//     server (for whitelist validation) import from here.
//
// Privacy contract (enforced by code review, not by types):
//   - No prop value may contain a URL, page title, image URL, file path,
//     query string, or any free-form user-typed text.
//   - No prop key may identify a single user (no email, no IP, no userId).
//   - When in doubt, omit the prop. The funnel only needs *counts* per
//     bucket, not contents.

import type { TelemetryProps } from './types';

// ── Event names ────────────────────────────────────────────────────────────
// Grouped by funnel stage. Comment the *intent* of each event — future
// contributors should know whether it's safe to add new call sites.
export const EVENTS = {
  // Install / activation funnel
  EXTENSION_INSTALLED: 'ext_installed', // chrome.runtime.onInstalled (reason=install)
  EXTENSION_UPDATED: 'ext_updated', // chrome.runtime.onInstalled (reason=update)
  EXTENSION_FIRST_OPEN: 'ext_first_open', // first sidepanel/popup open ever

  // Privacy / consent
  TELEMETRY_OPT_IN: 'telemetry_opt_in',
  TELEMETRY_OPT_OUT: 'telemetry_opt_out',

  // Core usage funnel
  SCAN_TRIGGERED: 'scan_triggered',
  SCAN_COMPLETED: 'scan_completed', // props: { count: number, durationMs: number }
  IMAGES_SHOWN: 'images_shown', // props: { count: number }
  DOWNLOAD_SINGLE: 'download_single', // props: { format?: string }
  DOWNLOAD_BATCH: 'download_batch', // props: { count: number }
  COPY_URL_SINGLE: 'copy_url_single',
  COPY_URL_BATCH: 'copy_url_batch', // props: { count: number }

  // Conversion funnel — the events that decide whether revenue happens
  PRO_UPSELL_SHOWN: 'pro_upsell_shown', // props: { trigger: string, feature?: string }
  PRO_UPSELL_DISMISSED: 'pro_upsell_dismissed',
  PRO_UPSELL_CTA_CLICKED: 'pro_upsell_cta_clicked', // "Get Pro →" / "Start Free Trial"
  PRICING_PAGE_VIEWED: 'pricing_viewed', // fired by the marketing site, not the extension
  CHECKOUT_STARTED: 'checkout_started', // fired by the marketing site
  // v1.2.5 pricing-page alternate CTA click ("No PayPal account? Pay by email
  // invoice") — client-side on the marketing site; the form submit itself
  // already surfaces server-side as invoice_requested.
  INVOICE_OFFER_CTA_CLICKED: 'invoice_offer_cta_clicked', // fired by the marketing site
  LICENSE_ACTIVATED: 'license_activated', // props: { plan: string }
  // Attribution bridge (v1.2.4): fired with license activation, carrying the
  // license-side instance id hash so paid licenses can join to telemetry —
  // see shared/telemetry.ts trackLicenseLink.
  LICENSE_LINK: 'license_link', // props: { linkHash: string }
  TRIAL_STARTED: 'trial_started',
  TRIAL_AUTO_STARTED: 'trial_auto_started', // props: { source: 'install' | 'update' }
  TRIAL_EXPIRED: 'trial_expired',
  // Trial grace-period banner (3-day post-expiry window) — the only
  // conversion touchpoint for expired trials. `shown` is throttled to
  // once/day/install (shared/trial.ts) since the banner is persistent UI.
  TRIAL_GRACE_BANNER_SHOWN: 'trial_grace_banner_shown', // props: { daysRemaining: number }
  TRIAL_GRACE_CTA_CLICKED: 'trial_grace_cta_clicked',
  // Trial expiry warning (last 3 days BEFORE expiry) — the pre-expiry
  // conversion touchpoint. Same once/day/install throttle as grace.
  TRIAL_EXPIRY_WARNING_SHOWN: 'trial_expiry_warning_shown', // props: { daysRemaining: number }
  TRIAL_EXPIRY_CTA_CLICKED: 'trial_expiry_cta_clicked', // props: { daysRemaining: number }
  // Trial value moment (B-plan, 2026-09-28): a big batch download's
  // completion is the strongest "moment of delight" — trial users see a
  // non-blocking banner there ("Downloaded N images · X days left") with
  // a Pro anchor. Trial users see NO other touchpoint mid-trial
  // (SoftPaywallBanner short-circuits on isProUser), so these are the
  // only in-trial conversion signals. NOT throttled: each trigger is a
  // real reach (≥50-image batches are naturally rare).
  TRIAL_VALUE_MOMENT_SHOWN: 'trial_value_moment_shown', // props: { count: number, daysRemaining: number }
  TRIAL_VALUE_MOMENT_CTA_CLICKED: 'trial_value_moment_cta_clicked', // props: { count: number, daysRemaining: number }
  // First-scan trial echo (Phase 1): the welcome page promises a 7-day trial;
  // the first successful scan is where that promise becomes concrete. Fired
  // once per install (shared/trial.ts claimTrialFirstScanNotice), so the
  // shown→cta pair is a clean one-shot reach measurement, not panel opens.
  TRIAL_FIRST_SCAN_NOTICE_SHOWN: 'trial_first_scan_notice_shown', // props: { count: number, daysRemaining: number }
  TRIAL_FIRST_SCAN_CTA_CLICKED: 'trial_first_scan_cta_clicked', // props: { count: number, daysRemaining: number }
  // Day-3/5/7 value recap. One impression per milestone per install, so the
  // funnel can read reach per day (does a day-3 recap move day-7 clicks?)
  // instead of a single blended number.
  TRIAL_RECAP_SHOWN: 'trial_recap_shown', // props: { day: number, count: number, daysRemaining: number }
  TRIAL_RECAP_CTA_CLICKED: 'trial_recap_cta_clicked', // props: { day: number, count: number, daysRemaining: number }
  // Post-grace expiry notice. One impression per install, so `shown` counts
  // expired trials that actually reopened the panel after grace — the cohort
  // that used to be dropped silently once the grace banner disappeared.
  TRIAL_ENDED_NOTICE_SHOWN: 'trial_ended_notice_shown', // props: { daysSinceExpiry: number, count: number }
  TRIAL_ENDED_NOTICE_CTA_CLICKED: 'trial_ended_notice_cta_clicked', // props: { daysSinceExpiry: number, count: number }
  // Weekly win-back (Phase 2). The ended notice is one-shot inside days
  // 3-33 after expiry; past that window the panel used to go silent for
  // good. `week` is 1-based (1..4) and counts reminders actually seen, so
  // the funnel can tell a first nudge from a last one.
  TRIAL_WEEKLY_WINBACK_SHOWN: 'trial_weekly_winback_shown', // props: { week: number, count: number }
  TRIAL_WEEKLY_WINBACK_CTA_CLICKED: 'trial_weekly_winback_cta_clicked', // props: { week: number, count: number }
  // Toolbar badge lit after expiry (2026-11-26). Fires once per install, from
  // the service worker, so it measures reach of the only surface that does
  // not require the panel to be open.
  TRIAL_BADGE_SHOWN: 'trial_badge_shown', // props: { daysSinceExpiry?: number, daysRemaining?: number }

  // Welcome page (Phase 2)
  WELCOME_PAGE_VIEWED: 'welcome_page_viewed', // props: { source: string }
  WELCOME_CTA_CLICKED: 'welcome_cta_clicked', // props: { action: string }

  // Onboarding activation funnel (Phase 2a). `bucket` is the
  // onboarding_flow_v1 variant — shipped explicitly because the envelope
  // abBucket is reserved for the pro-upsell experiment.
  ONBOARDING_STARTED: 'onboarding_started', // coach first sighted in the panel (v1.2.4; was the welcome CTA)
  ONBOARDING_SCAN_DONE: 'onboarding_scan_done', // first scan produced images
  ONBOARDING_DOWNLOAD_DONE: 'onboarding_download_done', // first download completed

  // Eagle export (Phase 5)
  EXPORT_EAGLE_STARTED: 'export_eagle_started', // props: { count: number }
  EXPORT_EAGLE_COMPLETED: 'export_eagle_completed', // props: { count, durationMs }
  EXPORT_EAGLE_FAILED: 'export_eagle_failed', // props: { reason: string }

  // AI tagging (Phase 4)
  AI_TAG_REQUESTED: 'ai_tag_requested',
  AI_TAG_COMPLETED: 'ai_tag_completed', // props: { tagCount: number }
  AI_TAG_FAILED: 'ai_tag_failed', // props: { reason: string }
  AI_QUOTA_EXHAUSTED: 'ai_quota_exhausted',

  // Pro-feature touchpoints — tells us WHICH paywall is most effective
  PRO_FEATURE_BLOCKED: 'pro_feature_blocked', // props: { feature: string }
  // Inline wall bar (v1.2.21): shown once per block (ZIP cap or exhausted
  // deep-scan allowance), then one action event per click. `partial` =
  // downloaded what the free plan fits, `upgrade` / `quota_upgrade` = opened
  // the Pro modal, `dismiss` = closed the bar.
  UPGRADE_WALL_SHOWN: 'upgrade_wall_shown', // props: { kind: 'zip' | 'quota', count?, max?, limit? }
  UPGRADE_WALL_ACTION: 'upgrade_wall_action', // props: { kind, action: 'partial' | 'upgrade' | 'quota_upgrade' | 'dismiss', count? }
  // Fired once per feature per install, and only while the license plan is
  // 'trial' (shared/trial-pro-usage.ts) — the quota counters deliberately
  // skip Pro users, so this is the only record of what a trial actually used.
  PRO_FEATURE_USED: 'pro_feature_used', // props: { feature: string }

  // Soft paywall (Sprint 2)
  SOFT_PAYWALL_SHOWN: 'soft_paywall_shown',
  SOFT_PAYWALL_DISMISSED: 'soft_paywall_dismissed',
  SOFT_PAYWALL_CTA_CLICKED: 'soft_paywall_cta_clicked',

  // Rating prompt — store-listing social proof funnel. `trigger` tells us
  // whether the "moment of delight" re-check (download) converts better
  // than the legacy mount-time check.
  RATING_PROMPT_SHOWN: 'rating_prompt_shown', // props: { trigger: 'mount' | 'download' | 'reminder', surface: 'modal' | 'nudge' }
  RATING_PROMPT_CTA: 'rating_prompt_cta', // props: { action: 'rate' | 'later' | 'never' }
  // Two-step prompt (2026-11-26): step 1 sentiment gate. 90d funnel showed
  // 62% "later" on the direct store ask; 👍 advances to the store CTA,
  // 👎 opens the feedback form instead of the store.
  RATING_PROMPT_SENTIMENT: 'rating_prompt_sentiment', // props: { sentiment: 'up' | 'down' }

  // Batch operations (Round 2)
  BATCH_FAVORITE: 'batch_favorite',
  BATCH_AI_TAG: 'batch_ai_tag',
  BATCH_DELETE: 'batch_delete',

  // Collection
  COLLECTION_ADDED: 'collection_added',
  COLLECTION_FULL: 'collection_full',
  COLLECTION_DUPLICATE: 'collection_duplicate',

  // Free tier limits
  AI_FREE_MONTHLY_LIMIT: 'ai_free_monthly_limit',

  // Filter events
  AI_TAG_FILTER_APPLIED: 'ai_tag_filter_applied',
  VISIBLE_FILTER_TOGGLED: 'visible_filter_toggled',
  // v1.2: which filters users actually touch — data for the next-version
  // decision on whether the filter row earns its 34px.
  FILTER_APPLIED: 'filter_applied', // props: { filter: string } (size/type/layout/url/filesize/color/sort/group)

  // Similar detection
  SIMILAR_DETECTION_COMPLETED: 'similar_detection_completed',

  // Link penetration (v1.1.0) — how often links→original extraction finds
  // anything and how well the deep gallery resolve converts.
  LINK_EXTRACT_FOUND: 'link_extract_found', // props: { count: number } (per scan, only when > 0)
  GALLERY_RESOLVE_STARTED: 'gallery_resolve_started', // props: { linkCount: number }
  GALLERY_RESOLVE_COMPLETED: 'gallery_resolve_completed', // props: { resolved: number, failed: number }

  // Deep scan (v1.2.0) — auto-scroll extraction funnel. triggered fires at
  // click intent; completed carries the run stats (stopReason tells us why
  // the loop ended: bottom | stalled | maxSteps | maxDuration | maxImages |
  // aborted). cancelled fires when the user aborts mid-run.
  DEEP_SCAN_TRIGGERED: 'deep_scan_triggered',
  DEEP_SCAN_COMPLETED: 'deep_scan_completed', // props: { count, newCount, steps, durationMs, stopReason }
  DEEP_SCAN_CANCELLED: 'deep_scan_cancelled', // props: { steps, durationMs }

  // Growth experiments (2026-10-13 batch, from the full-funnel audit of
  // 1070 installs): 455 installs scanned but never downloaded — the
  // biggest funnel break. The download nudge bar is a prominent CTA strip
  // above the image grid after every completed scan.
  DOWNLOAD_NUDGE_SHOWN: 'download_nudge_shown', // props: { count: number }
  DOWNLOAD_NUDGE_CTA_CLICKED: 'download_nudge_cta_clicked', // props: { count: number }
  DOWNLOAD_NUDGE_DISMISSED: 'download_nudge_dismissed', // props: { count: number }
  // First-batch result card (v1.2.22, ux-review 12-07 #10): the first
  // successful batch is the one moment the tool visibly "worked", and
  // 83.4% of trials go idle after day 1. One impression per install
  // (shared/first-batch.ts), so `shown` counts installs that ever completed
  // a first batch — an activation denominator the funnel never had.
  FIRST_BATCH_RESULT_SHOWN: 'first_batch_result_shown', // props: { count: number, seconds: number }
  // Win-back hero for expired trials inside ProUpgradeModal (575/692
  // trials expired with no re-engagement touchpoint once grace ends).
  // Click telemetry reuses pro_upsell_cta_clicked with cta='winback_pricing'.
  PRO_WINBACK_SHOWN: 'pro_winback_shown', // props: { count: number }

  // Referral / Share-to-Earn
  REFERRAL_LINK_COPIED: 'referral_link_copied',
  REFERRAL_LINK_SHARED: 'referral_link_shared', // props: { method: string }
  REFERRAL_CLAIMED: 'referral_claimed', // props: { bonusDays: number }

  // Health / errors (counts only, never the message)
  ERROR_OCCURRED: 'error_occurred', // props: { code: string }
} as const;

export type TelemetryEventName = (typeof EVENTS)[keyof typeof EVENTS];

// ── Server-side whitelist ──────────────────────────────────────────────────
// The receiver MUST drop any event whose name is not in this Set. This is a
// defense in depth: if the client is ever compromised or a bad SDK build
// ships, we don't pollute the table with arbitrary strings.
export const TELEMETRY_EVENT_WHITELIST: ReadonlySet<string> = new Set(Object.values(EVENTS));

// ── Allowed prop keys per event ────────────────────────────────────────────
// Keys NOT listed here are dropped server-side (and ideally never set
// client-side). Values are still constrained to TelemetryPropValue
// (string | number | boolean) by the type system.
//
// `*` here means "any whitelisted prop key is allowed for this event"; we
// don't currently use it because every event below has an explicit, narrow
// shape. If you need a new event, add it to EVENTS first AND add its prop
// keys here AND update the server whitelist test.
export const EVENT_PROP_SCHEMAS: Record<TelemetryEventName, readonly string[]> = {
  // browser: 'chrome' | 'edge' | 'other' — the Chrome Web Store GA4
  // property cannot see Edge Add-ons installs, so channel splits need
  // this self-reported tag.
  [EVENTS.EXTENSION_INSTALLED]: ['browser'],
  [EVENTS.EXTENSION_UPDATED]: ['fromVersion', 'toVersion'],
  [EVENTS.EXTENSION_FIRST_OPEN]: [],

  [EVENTS.TELEMETRY_OPT_IN]: [],
  [EVENTS.TELEMETRY_OPT_OUT]: [],

  [EVENTS.SCAN_TRIGGERED]: ['mode'], // mode: "auto" | "manual" | "rescan"
  [EVENTS.SCAN_COMPLETED]: ['count', 'durationMs'],
  [EVENTS.IMAGES_SHOWN]: ['count'],
  [EVENTS.DOWNLOAD_SINGLE]: ['format'],
  [EVENTS.DOWNLOAD_BATCH]: ['count'],
  [EVENTS.COPY_URL_SINGLE]: [],
  [EVENTS.COPY_URL_BATCH]: ['count'],

  // Conversion funnel — abBucket is auto-injected by shared/telemetry.ts
  // from the envelope meta when the event schema declares it. We list it
  // explicitly on every conversion event so the funnel can slice control
  // vs. variant on EVERY step (shown / dismissed / cta / pricing / checkout
  // / activated / trial). Adding abBucket later requires a backfill, which
  // is painful — better to overdeclare now.
  [EVENTS.PRO_UPSELL_SHOWN]: ['trigger', 'abBucket', 'feature'], // feature: wall key ('batch_zip', 'reverse_search', ...) when the modal was opened by a blocked action
  [EVENTS.PRO_UPSELL_DISMISSED]: ['trigger', 'abBucket'],
  [EVENTS.PRO_UPSELL_CTA_CLICKED]: ['trigger', 'abBucket', 'cta'], // cta: "trial" | "pricing" | "activate" | "get_pro"
  [EVENTS.PRICING_PAGE_VIEWED]: ['referrer', 'abBucket'], // referrer: "extension" | "google" | "direct" | ...
  [EVENTS.CHECKOUT_STARTED]: ['plan', 'abBucket'],
  [EVENTS.INVOICE_OFFER_CTA_CLICKED]: ['plan', 'abBucket'],
  [EVENTS.LICENSE_ACTIVATED]: ['plan', 'abBucket'],
  [EVENTS.LICENSE_LINK]: ['linkHash'],
  [EVENTS.TRIAL_STARTED]: ['abBucket'],
  [EVENTS.TRIAL_AUTO_STARTED]: ['source', 'abBucket'],
  [EVENTS.TRIAL_EXPIRED]: ['abBucket'],
  [EVENTS.TRIAL_GRACE_BANNER_SHOWN]: ['daysRemaining', 'abBucket'],
  [EVENTS.TRIAL_GRACE_CTA_CLICKED]: ['abBucket'],
  [EVENTS.TRIAL_EXPIRY_WARNING_SHOWN]: ['daysRemaining', 'abBucket'],
  [EVENTS.TRIAL_EXPIRY_CTA_CLICKED]: ['daysRemaining', 'abBucket'],
  [EVENTS.TRIAL_VALUE_MOMENT_SHOWN]: ['count', 'daysRemaining', 'abBucket'],
  [EVENTS.TRIAL_VALUE_MOMENT_CTA_CLICKED]: ['count', 'daysRemaining', 'abBucket'],
  [EVENTS.TRIAL_FIRST_SCAN_NOTICE_SHOWN]: ['count', 'daysRemaining', 'abBucket'],
  [EVENTS.TRIAL_FIRST_SCAN_CTA_CLICKED]: ['count', 'daysRemaining', 'abBucket'],
  [EVENTS.TRIAL_RECAP_SHOWN]: ['day', 'count', 'daysRemaining', 'abBucket'],
  [EVENTS.TRIAL_RECAP_CTA_CLICKED]: ['day', 'count', 'daysRemaining', 'abBucket'],
  [EVENTS.TRIAL_ENDED_NOTICE_SHOWN]: ['daysSinceExpiry', 'count', 'abBucket'],
  [EVENTS.TRIAL_ENDED_NOTICE_CTA_CLICKED]: ['daysSinceExpiry', 'count', 'abBucket'],
  [EVENTS.TRIAL_WEEKLY_WINBACK_SHOWN]: ['week', 'count', 'abBucket'],
  [EVENTS.TRIAL_WEEKLY_WINBACK_CTA_CLICKED]: ['week', 'count', 'abBucket'],
  [EVENTS.TRIAL_BADGE_SHOWN]: ['daysSinceExpiry', 'daysRemaining', 'abBucket'],

  [EVENTS.WELCOME_PAGE_VIEWED]: ['source'],
  [EVENTS.WELCOME_CTA_CLICKED]: ['action'],

  [EVENTS.ONBOARDING_STARTED]: ['bucket'],
  [EVENTS.ONBOARDING_SCAN_DONE]: ['bucket'],
  [EVENTS.ONBOARDING_DOWNLOAD_DONE]: ['bucket'],

  [EVENTS.EXPORT_EAGLE_STARTED]: ['count'],
  [EVENTS.EXPORT_EAGLE_COMPLETED]: ['count', 'durationMs'],
  [EVENTS.EXPORT_EAGLE_FAILED]: ['reason'],

  [EVENTS.AI_TAG_REQUESTED]: [],
  [EVENTS.AI_TAG_COMPLETED]: ['tagCount'],
  [EVENTS.AI_TAG_FAILED]: ['reason'],
  [EVENTS.AI_QUOTA_EXHAUSTED]: [],

  // `bucket` = surface-level experiment variant (e.g. quota_tighten_v1),
  // distinct from the envelope-level `abBucket` reserved for PRO_UPSELL_COPY.
  [EVENTS.PRO_FEATURE_BLOCKED]: ['feature', 'abBucket', 'bucket'],
  [EVENTS.UPGRADE_WALL_SHOWN]: ['kind', 'count', 'max', 'limit', 'feature', 'abBucket'],
  [EVENTS.UPGRADE_WALL_ACTION]: ['kind', 'action', 'count', 'abBucket'],
  [EVENTS.PRO_FEATURE_USED]: ['feature'],

  [EVENTS.SOFT_PAYWALL_SHOWN]: ['triggerCount', 'abBucket'], // download count threshold
  [EVENTS.SOFT_PAYWALL_DISMISSED]: ['action', 'abBucket'], // action: "later" | "close"
  [EVENTS.SOFT_PAYWALL_CTA_CLICKED]: ['action', 'abBucket'], // action: "trial" | "pricing"

  [EVENTS.RATING_PROMPT_SHOWN]: ['trigger', 'surface'], // trigger: "mount" | "download" | "reminder"; surface: "modal" | "nudge"
  [EVENTS.RATING_PROMPT_CTA]: ['action'], // action: "rate" | "later" | "never"
  [EVENTS.RATING_PROMPT_SENTIMENT]: ['sentiment'], // sentiment: "up" | "down"

  [EVENTS.BATCH_FAVORITE]: ['count'],
  [EVENTS.BATCH_AI_TAG]: ['count'],
  [EVENTS.BATCH_DELETE]: ['count'],
  [EVENTS.COLLECTION_ADDED]: [],
  [EVENTS.COLLECTION_FULL]: [],
  [EVENTS.COLLECTION_DUPLICATE]: [],
  [EVENTS.AI_FREE_MONTHLY_LIMIT]: [],
  [EVENTS.AI_TAG_FILTER_APPLIED]: ['tag'],
  [EVENTS.VISIBLE_FILTER_TOGGLED]: ['enabled'],
  [EVENTS.FILTER_APPLIED]: ['filter'],
  [EVENTS.SIMILAR_DETECTION_COMPLETED]: ['groupCount', 'totalImages'],
  [EVENTS.LINK_EXTRACT_FOUND]: ['count'],
  [EVENTS.GALLERY_RESOLVE_STARTED]: ['linkCount'],
  [EVENTS.GALLERY_RESOLVE_COMPLETED]: ['resolved', 'failed'],
  [EVENTS.DEEP_SCAN_TRIGGERED]: [],
  [EVENTS.DEEP_SCAN_COMPLETED]: ['count', 'newCount', 'steps', 'durationMs', 'stopReason'],
  [EVENTS.DEEP_SCAN_CANCELLED]: ['steps', 'durationMs'],
  // Growth experiments (2026-10-13) — abBucket declared for the same
  // "overdeclare now, avoid backfill later" reason as the funnel events.
  [EVENTS.DOWNLOAD_NUDGE_SHOWN]: ['count', 'abBucket'],
  [EVENTS.DOWNLOAD_NUDGE_CTA_CLICKED]: ['count', 'abBucket'],
  [EVENTS.DOWNLOAD_NUDGE_DISMISSED]: ['count', 'abBucket'],
  [EVENTS.FIRST_BATCH_RESULT_SHOWN]: ['count', 'seconds', 'abBucket'],
  [EVENTS.PRO_WINBACK_SHOWN]: ['count', 'abBucket'],
  [EVENTS.REFERRAL_LINK_COPIED]: [],
  [EVENTS.REFERRAL_LINK_SHARED]: ['method'],
  [EVENTS.REFERRAL_CLAIMED]: ['bonusDays'],
  [EVENTS.ERROR_OCCURRED]: ['code'],
};

// ── Validation helpers (used by both client SDK and server route) ──────────

/**
 * Returns true iff the event name is in the whitelist. Both sides of the
 * wire call this — the client uses it as a developer assertion, the server
 * uses it as a hard drop filter.
 */
export function isKnownEvent(name: string): name is TelemetryEventName {
  return TELEMETRY_EVENT_WHITELIST.has(name);
}

/**
 * Returns a sanitized copy of `props` with only the keys allowed for this
 * event. Unknown keys are silently dropped. Returns `undefined` if the
 * resulting object would be empty (so we don't ship `props: {}`).
 *
 * Server-side uses this as the second line of defense even after the
 * client has already filtered, because we can't trust the client.
 */
export function sanitizeEventProps(
  name: string,
  props: TelemetryProps | undefined
): TelemetryProps | undefined {
  if (!props || !isKnownEvent(name)) return undefined;
  const allowed = EVENT_PROP_SCHEMAS[name];
  if (allowed.length === 0) return undefined;

  const out: TelemetryProps = {};
  for (const key of allowed) {
    const v = props[key];
    if (v === undefined || v === null) continue;
    if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') {
      out[key] = v;
    }
  }
  return Object.keys(out).length > 0 ? out : undefined;
}
