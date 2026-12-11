// Unit tests for shared/hotlink.ts — the hotlink-CDN domain matcher shared by
// the DNR rule (background) and the single-download blob path (sidepanel).
import { describe, expect, it } from 'vitest';

import { isHotlinkProtectedUrl } from '../shared/hotlink';

describe('isHotlinkProtectedUrl', () => {
  it('matches sinaimg.cn CDN subdomains (wx / tvax / h5)', () => {
    expect(isHotlinkProtectedUrl('https://wx4.sinaimg.cn/orj360/abc.jpg')).toBe(true);
    expect(
      isHotlinkProtectedUrl('https://tvax3.sinaimg.cn/crop.0.0.1051.1051.1024/abc.jpg?KID=imgbed')
    ).toBe(true);
    expect(isHotlinkProtectedUrl('https://h5.sinaimg.cn/abc.jpg')).toBe(true);
  });

  it('matches the bare domain', () => {
    expect(isHotlinkProtectedUrl('https://sinaimg.cn/abc.jpg')).toBe(true);
  });

  it('does not match lookalike hosts', () => {
    expect(isHotlinkProtectedUrl('https://evil-sinaimg.cn/abc.jpg')).toBe(false);
    expect(isHotlinkProtectedUrl('https://sinaimg.cn.evil.com/abc.jpg')).toBe(false);
    expect(isHotlinkProtectedUrl('https://example.com/photo.jpg')).toBe(false);
  });

  it('returns false for unparseable URLs', () => {
    expect(isHotlinkProtectedUrl('not a url')).toBe(false);
    expect(isHotlinkProtectedUrl('')).toBe(false);
  });
});
