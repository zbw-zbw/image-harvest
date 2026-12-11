// Unit tests for background/hotlink-referer.ts — the Weibo CDN hotlink fix.
//
// What we pin:
//   - Both session rules set a weibo Referer (browser UA + weibo referer is
//     what sinaimg.cn serves) on the sinaimg.cn domain only.
//   - Rule 1 (subresources) is scoped to our own initiator, so page-initiated
//     Weibo loads are never rewritten.
//   - Rule 2 (main_frame) is initiator-unscoped: chrome.tabs.create and
//     address-bar navigations are browser-initiated with no initiator.
//   - Builds without declarativeNetRequest skip silently (additive rule).
//   - A rejected updateSessionRules never throws — boot calls this
//     fire-and-forget.
//
// chrome is stubbed as a global because this file runs in the node environment.
import { afterEach, describe, expect, it, vi } from 'vitest';

import { initHotlinkRefererRules } from '../background/hotlink-referer';

function stubChrome(updateSessionRules?: ReturnType<typeof vi.fn>) {
  vi.stubGlobal('chrome', {
    runtime: { id: 'test-extension-id' },
    declarativeNetRequest: updateSessionRules
      ? {
          updateSessionRules,
          RuleActionType: { MODIFY_HEADERS: 'modifyHeaders' },
          HeaderOperation: { REMOVE: 'remove', SET: 'set' },
          ResourceType: {
            IMAGE: 'image',
            XMLHTTPREQUEST: 'xmlhttprequest',
            OTHER: 'other',
            MAIN_FRAME: 'main_frame',
          },
        }
      : undefined,
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('initHotlinkRefererRules', () => {
  it('registers two session rules setting a weibo Referer on sinaimg requests', () => {
    const updateSessionRules = vi.fn().mockResolvedValue(undefined);
    stubChrome(updateSessionRules);
    initHotlinkRefererRules();
    expect(updateSessionRules).toHaveBeenCalledTimes(1);
    const arg = updateSessionRules.mock.calls[0][0];
    expect(arg.removeRuleIds).toEqual([1, 2]);
    expect(arg.addRules).toHaveLength(2);
    for (const rule of arg.addRules) {
      expect(rule.action.type).toBe('modifyHeaders');
      expect(rule.action.requestHeaders).toEqual([
        { header: 'Referer', operation: 'set', value: 'https://weibo.com/' },
      ]);
      expect(rule.condition.requestDomains).toEqual(['sinaimg.cn']);
    }
    // Rule 1: extension-initiated subresources only.
    expect(arg.addRules[0].condition.initiatorDomains).toEqual(['test-extension-id']);
    expect(arg.addRules[0].condition.resourceTypes).toEqual(['image', 'xmlhttprequest', 'other']);
    // Rule 2: main_frame navigations (tabs.create / address bar) carry no
    // initiator, so this rule must stay initiator-unscoped to match them.
    expect(arg.addRules[1].condition.initiatorDomains).toBeUndefined();
    expect(arg.addRules[1].condition.resourceTypes).toEqual(['main_frame']);
  });

  it('is a noop when declarativeNetRequest is unavailable', () => {
    stubChrome(undefined);
    expect(() => initHotlinkRefererRules()).not.toThrow();
  });

  it('swallows a rejected updateSessionRules so boot never breaks', () => {
    const updateSessionRules = vi.fn().mockRejectedValue(new Error('dnr unavailable'));
    stubChrome(updateSessionRules);
    expect(() => initHotlinkRefererRules()).not.toThrow();
  });
});
