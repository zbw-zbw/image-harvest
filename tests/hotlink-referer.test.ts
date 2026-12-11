// Unit tests for background/hotlink-referer.ts — the Weibo CDN hotlink fix.
//
// What we pin:
//   - The session rule sets a weibo Referer (browser UA + weibo referer is what
//     sinaimg.cn serves) and is scoped to our own initiator + the sinaimg.cn
//     domain, so page-initiated Weibo loads are never rewritten.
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
          ResourceType: { IMAGE: 'image', XMLHTTPREQUEST: 'xmlhttprequest', OTHER: 'other' },
        }
      : undefined,
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('initHotlinkRefererRules', () => {
  it('registers a session rule setting a weibo Referer on extension-initiated sinaimg requests', () => {
    const updateSessionRules = vi.fn().mockResolvedValue(undefined);
    stubChrome(updateSessionRules);
    initHotlinkRefererRules();
    expect(updateSessionRules).toHaveBeenCalledTimes(1);
    const arg = updateSessionRules.mock.calls[0][0];
    expect(arg.removeRuleIds).toEqual([1]);
    const rule = arg.addRules[0];
    expect(rule.action.type).toBe('modifyHeaders');
    expect(rule.action.requestHeaders).toEqual([
      { header: 'Referer', operation: 'set', value: 'https://weibo.com/' },
    ]);
    expect(rule.condition.requestDomains).toEqual(['sinaimg.cn']);
    expect(rule.condition.initiatorDomains).toEqual(['test-extension-id']);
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
