// Unit tests for shared/original-url.ts — the zhimg size-suffix upgrade used
// by every download/export path (single, ZIP, collection, Eagle).
import { describe, expect, it } from 'vitest';

import { resolveOriginalImageUrl } from '../shared/original-url';

describe('resolveOriginalImageUrl', () => {
  it('upgrades capped suffixes to _r on zhimg subdomains', () => {
    expect(resolveOriginalImageUrl('https://picx.zhimg.com/v2-abc_1440w.jpg')).toBe(
      'https://picx.zhimg.com/v2-abc_r.jpg'
    );
    expect(resolveOriginalImageUrl('https://pic1.zhimg.com/v2-abc_720w.jpg')).toBe(
      'https://pic1.zhimg.com/v2-abc_r.jpg'
    );
    expect(resolveOriginalImageUrl('https://pic3.zhimg.com/v2-abc_b.jpg')).toBe(
      'https://pic3.zhimg.com/v2-abc_r.jpg'
    );
  });

  it('keeps the format extension (jpeg / png / webp)', () => {
    expect(resolveOriginalImageUrl('https://picx.zhimg.com/v2-abc_1440w.jpeg')).toBe(
      'https://picx.zhimg.com/v2-abc_r.jpeg'
    );
    expect(resolveOriginalImageUrl('https://picx.zhimg.com/v2-abc_1440w.png')).toBe(
      'https://picx.zhimg.com/v2-abc_r.png'
    );
    expect(resolveOriginalImageUrl('https://picx.zhimg.com/v2-abc_1440w.webp')).toBe(
      'https://picx.zhimg.com/v2-abc_r.webp'
    );
  });

  it('never upgrades gif (zhimg returns 400 for _r.gif)', () => {
    const url = 'https://picx.zhimg.com/v2-abc_1440w.gif';
    expect(resolveOriginalImageUrl(url)).toBe(url);
  });

  it('preserves the query string', () => {
    expect(resolveOriginalImageUrl('https://picx.zhimg.com/v2-abc_1440w.jpg?source=1940ef5c')).toBe(
      'https://picx.zhimg.com/v2-abc_r.jpg?source=1940ef5c'
    );
  });

  it('is idempotent and leaves uncapped URLs alone', () => {
    const original = 'https://picx.zhimg.com/v2-abc_r.jpg';
    expect(resolveOriginalImageUrl(original)).toBe(original);
    const bare = 'https://picx.zhimg.com/v2-abc.jpg';
    expect(resolveOriginalImageUrl(bare)).toBe(bare);
  });

  it('does not touch other hosts or lookalike domains', () => {
    const other = 'https://example.com/v2-abc_1440w.jpg';
    expect(resolveOriginalImageUrl(other)).toBe(other);
    const lookalike = 'https://evil-zhimg.com/v2-abc_1440w.jpg';
    expect(resolveOriginalImageUrl(lookalike)).toBe(lookalike);
    const suffix = 'https://zhimg.com.evil.com/v2-abc_1440w.jpg';
    expect(resolveOriginalImageUrl(suffix)).toBe(suffix);
  });

  it('returns the input for unparseable URLs', () => {
    expect(resolveOriginalImageUrl('not a url')).toBe('not a url');
    expect(resolveOriginalImageUrl('')).toBe('');
  });
});
