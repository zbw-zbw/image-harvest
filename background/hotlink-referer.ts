// Hotlink-referer fix for the Weibo image CDN (sinaimg.cn).
//
// sinaimg.cn gates on Referer + User-Agent together (verified 2026-12-11):
// a browser UA is only served with a weibo.* Referer (empty Referer 403s),
// while a non-browser UA also accepts empty Referer; any other Referer 403s.
// Extension contexts send a chrome-extension:// Referer with a browser UA, so
// every Weibo image 403s while the same URL loads fine inside the page. Setting
// the Referer to weibo.com on extension-initiated CDN requests satisfies the
// gate; page-initiated loads are untouched (rule scoped to our own initiator).
// The downloads API bypasses DNR entirely, so single downloads fetch a blob
// instead (sidepanel/actions.ts).
import { HOTLINK_REQUEST_DOMAINS } from '../shared/hotlink';

const HOTLINK_RULE_ID = 1;
const HOTLINK_NAV_RULE_ID = 2;
const WEIBO_REFERER = 'https://weibo.com/';

/** Register the session rules that set a weibo Referer on CDN requests. */
export function initHotlinkRefererRules(): void {
  const dnr = chrome.declarativeNetRequest;
  // Older / non-Chromium builds without DNR: skip silently, the rules are
  // additive and must never break boot.
  if (!dnr?.updateSessionRules) return;
  const refererAction: chrome.declarativeNetRequest.RuleAction = {
    type: dnr.RuleActionType.MODIFY_HEADERS,
    requestHeaders: [
      { header: 'Referer', operation: dnr.HeaderOperation.SET, value: WEIBO_REFERER },
    ],
  };
  void dnr
    .updateSessionRules({
      removeRuleIds: [HOTLINK_RULE_ID, HOTLINK_NAV_RULE_ID],
      addRules: [
        {
          id: HOTLINK_RULE_ID,
          priority: 1,
          action: refererAction,
          condition: {
            requestDomains: HOTLINK_REQUEST_DOMAINS,
            initiatorDomains: [chrome.runtime.id],
            resourceTypes: [
              dnr.ResourceType.IMAGE,
              dnr.ResourceType.XMLHTTPREQUEST,
              dnr.ResourceType.OTHER,
            ],
          },
        },
        // Open-in-new-tab (chrome.tabs.create) and address-bar navigations are
        // browser-initiated with no initiator, so the initiator-scoped rule
        // above never matches them. This one is unscoped but limited to
        // main_frame navigations to the CDN domain itself.
        {
          id: HOTLINK_NAV_RULE_ID,
          priority: 1,
          action: refererAction,
          condition: {
            requestDomains: HOTLINK_REQUEST_DOMAINS,
            resourceTypes: [dnr.ResourceType.MAIN_FRAME],
          },
        },
      ],
    })
    .catch(() => {
      /* rules are additive — never let them break boot */
    });
}
