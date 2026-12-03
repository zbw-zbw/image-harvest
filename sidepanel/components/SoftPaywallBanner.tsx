// Soft paywall banner — the gentle counterpart to ProUpgradeModal.
//
// Appears at the top of the sidepanel ONCE the user has accumulated enough
// successful downloads (SOFT_PAYWALL_THRESHOLD), and only when the
// shouldShowBanner() gate in shared/paywall-state.ts returns true. The
// banner is non-blocking (no overlay), occupies its own row above the
// toolbar, and offers two CTAs:
//   - If trial-eligible: Primary "Try Pro Free" — opens the upgrade modal.
//   - If trial-ineligible (already used trial): Primary "Upgrade Now" — opens
//     the upgrade modal with purchase-focused messaging.
//   - Secondary "Maybe later" — dismiss + start the cooldown window.
//
// The banner state (visible / hidden) lives in this component as a useState
// hook because it's purely transient UI and never read by anyone else.
// Persistent decisions go through shared/paywall-state.ts.
import { useEffect, useRef, useState } from 'preact/hooks';
import { markDismissed, markShown, shouldShowBanner } from '../../shared/paywall-state';
import { state } from '../state';
import { track } from '../../shared/telemetry';
import { EVENTS } from '../../shared/telemetry-events';
import { t } from '../../shared/i18n';
import { isTrialEligible } from '../../shared/trial';
import { useStoreSelector } from './storeHook';

/**
 * Open the Pro upgrade modal. We DO NOT call markResolved() here — the
 * user might still abandon the modal without converting. resolved is set
 * only on an actual conversion: a started trial (ProUpgradeModal's trial
 * branch, background/auto-trial.ts) or an activated license
 * (activateLicense in shared/license.ts).
 */
function openUpgradeModal(): void {
  state.proUpgradeModalState = { open: true, errorText: '' };
  void track(EVENTS.SOFT_PAYWALL_CTA_CLICKED, { action: 'trial' });
}

export function SoftPaywallBanner() {
  const [visible, setVisible] = useState(false);
  const [trialEligible, setTrialEligible] = useState(false);
  const isPro = useStoreSelector((s) => s.isProUser);
  const proStatusResolved = useStoreSelector((s) => s.proStatusResolved);
  const decided = useRef(false);

  // One-shot decision, but only once the plan is KNOWN. This component
  // mounts ~1.5s before VALIDATE_LICENSE resolves, so the old mount-time
  // `if (state.isProUser) return` read the free-tier default and showed
  // every Pro install the "trial ended, upgrade" banner. Subscribing also
  // retracts the banner if the user activates a license mid-session.
  useEffect(() => {
    if (isPro || !proStatusResolved || decided.current) return;
    decided.current = true;
    let cancelled = false;
    void (async () => {
      const ok = await shouldShowBanner();
      if (cancelled || !ok) return;
      const eligible = await isTrialEligible();
      if (cancelled) return;
      setTrialEligible(eligible);
      await markShown();
      void track(EVENTS.SOFT_PAYWALL_SHOWN);
      setVisible(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [isPro, proStatusResolved]);

  function handleDismiss(): void {
    void markDismissed();
    void track(EVENTS.SOFT_PAYWALL_DISMISSED, { action: 'later' });
    setVisible(false);
  }

  function handleClose(): void {
    void markDismissed();
    void track(EVENTS.SOFT_PAYWALL_DISMISSED, { action: 'close' });
    setVisible(false);
  }

  function handleTry(): void {
    openUpgradeModal();
    setVisible(false);
  }

  if (!visible || isPro) return null;

  const ctaKey = trialEligible ? 'paywall_banner_try_cta' : 'paywall_banner_upgrade_cta';
  const descKey = trialEligible ? 'paywall_banner_desc' : 'paywall_banner_upgrade_desc';

  return (
    <div
      id="soft-paywall-banner"
      class={`soft-paywall-banner${trialEligible ? '' : ' soft-paywall-banner--upgrade'}`}
      role="region"
      aria-label="Pro upgrade suggestion"
    >
      <div class="soft-paywall-banner-icon" aria-hidden="true">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
          <path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
          <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
          <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
        </svg>
      </div>
      <div class="soft-paywall-banner-text">
        <strong>{t('paywall_banner_title')}</strong>
        <span>{t(descKey)}</span>
      </div>
      <div class="soft-paywall-banner-actions">
        <button
          id="btn-soft-paywall-try"
          type="button"
          class={`btn btn-primary btn-sm${trialEligible ? '' : ' btn-upgrade-cta'}`}
          onClick={handleTry}
        >
          {t(ctaKey)}
        </button>
        <button
          id="btn-soft-paywall-later"
          type="button"
          class="btn btn-secondary btn-sm"
          onClick={handleDismiss}
        >
          {t('paywall_banner_later')}
        </button>
      </div>
      <button
        id="btn-soft-paywall-close"
        type="button"
        class="soft-paywall-banner-close icon-btn"
        title={t('common_dismiss')}
        aria-label={t('common_dismiss')}
        onClick={handleClose}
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
