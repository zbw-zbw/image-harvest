// Hotlink-referer fix for the Weibo image CDN (sinaimg.cn).
//
// sinaimg.cn gates on Referer + User-Agent together (verified 2026-12-11):
// a browser UA is only served with a weibo.* Referer (empty Referer 403s),
// while a non-browser UA also accepts empty Referer; any other Referer 403s.
// Extension contexts send a chrome-extension:// Referer with a browser UA, so
// every Weibo image 403s while the same URL loads fine inside the page. Setting
// the Referer to weibo.com on extension-initiated CDN requests satisfies the
// gate; page-initiated loads are untouched (rule scoped to our own initiator).
const HOTLINK_RULE_ID = 1;
const WEIBO_REFERER = 'https://weibo.com/';

/** Register the session rule that sets a weibo Referer on our CDN requests. */
export function initHotlinkRefererRules(): void {
  const dnr = chrome.declarativeNetRequest;
  // Older / non-Chromium builds without DNR: skip silently, the rule is
  // additive and must never break boot.
  if (!dnr?.updateSessionRules) return;
  void dnr
    .updateSessionRules({
      removeRuleIds: [HOTLINK_RULE_ID],
      addRules: [
        {
          id: HOTLINK_RULE_ID,
          priority: 1,
          action: {
            type: dnr.RuleActionType.MODIFY_HEADERS,
            requestHeaders: [
              { header: 'Referer', operation: dnr.HeaderOperation.SET, value: WEIBO_REFERER },
            ],
          },
          condition: {
            requestDomains: ['sinaimg.cn'],
            initiatorDomains: [chrome.runtime.id],
            resourceTypes: [
              dnr.ResourceType.IMAGE,
              dnr.ResourceType.XMLHTTPREQUEST,
              dnr.ResourceType.OTHER,
            ],
          },
        },
      ],
    })
    .catch(() => {
      /* rule is additive — never let it break boot */
    });
}
