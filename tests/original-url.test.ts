// Unit tests for shared/original-url.ts — the zhimg / hdslb / Shopify
// size-cap upgrade used by every download/export path (single, ZIP,
// collection, Eagle).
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

describe('resolveOriginalImageUrl (hdslb)', () => {
  it('strips the @ display suffix on hdslb subdomains', () => {
    expect(resolveOriginalImageUrl('https://i0.hdslb.com/bfs/new_dyn/abc.jpg@1192w')).toBe(
      'https://i0.hdslb.com/bfs/new_dyn/abc.jpg'
    );
    expect(resolveOriginalImageUrl('https://i1.hdslb.com/bfs/new_dyn/abc.jpg@1192w_1192h')).toBe(
      'https://i1.hdslb.com/bfs/new_dyn/abc.jpg'
    );
    expect(
      resolveOriginalImageUrl(
        'https://i2.hdslb.com/bfs/archive/abc.jpg@672w_378h_1c_!web-home-common-cover'
      )
    ).toBe('https://i2.hdslb.com/bfs/archive/abc.jpg');
  });

  it('strips avif/webp variant suffixes back to the source format', () => {
    expect(resolveOriginalImageUrl('https://i1.hdslb.com/bfs/new_dyn/abc.jpg@1192w.avif')).toBe(
      'https://i1.hdslb.com/bfs/new_dyn/abc.jpg'
    );
    expect(resolveOriginalImageUrl('https://i1.hdslb.com/bfs/new_dyn/abc.jpg@1192w.webp')).toBe(
      'https://i1.hdslb.com/bfs/new_dyn/abc.jpg'
    );
    expect(
      resolveOriginalImageUrl('https://i1.hdslb.com/bfs/face/member/noface.jpg@96w_96h_1c_1s.webp')
    ).toBe('https://i1.hdslb.com/bfs/face/member/noface.jpg');
  });

  it('strips gif suffixes too (hdslb never rescales GIFs, same bytes)', () => {
    expect(resolveOriginalImageUrl('https://i0.hdslb.com/bfs/new_dyn/abc.gif@1192w')).toBe(
      'https://i0.hdslb.com/bfs/new_dyn/abc.gif'
    );
  });

  it('preserves the query string', () => {
    expect(
      resolveOriginalImageUrl('https://i0.hdslb.com/bfs/archive/abc.jpg@672w_378h_1c.jpg?x=1')
    ).toBe('https://i0.hdslb.com/bfs/archive/abc.jpg?x=1');
  });

  it('is idempotent and leaves unsuffixed URLs alone', () => {
    const original = 'https://i0.hdslb.com/bfs/new_dyn/abc.jpg';
    expect(resolveOriginalImageUrl(original)).toBe(original);
    const sprite = 'https://i0.hdslb.com/bfs/static/jinkela/video/asserts/22-coin-ani.png';
    expect(resolveOriginalImageUrl(sprite)).toBe(sprite);
  });

  it('does not touch other hosts or lookalike domains', () => {
    const other = 'https://example.com/abc.jpg@1192w';
    expect(resolveOriginalImageUrl(other)).toBe(other);
    const lookalike = 'https://evil-hdslb.com/abc.jpg@1192w';
    expect(resolveOriginalImageUrl(lookalike)).toBe(lookalike);
    const suffix = 'https://hdslb.com.evil.com/abc.jpg@1192w';
    expect(resolveOriginalImageUrl(suffix)).toBe(suffix);
  });
});

describe('resolveOriginalImageUrl (shopify)', () => {
  it('drops the width parameter on cdn.shopify.com and keeps v', () => {
    expect(
      resolveOriginalImageUrl(
        'https://cdn.shopify.com/s/files/1/1104/4168/files/shoe.png?v=1751900449&width=1024'
      )
    ).toBe('https://cdn.shopify.com/s/files/1/1104/4168/files/shoe.png?v=1751900449');
  });

  it('drops a lone width parameter entirely', () => {
    expect(
      resolveOriginalImageUrl('https://cdn.shopify.com/s/files/1/0094/2252/files/abc.jpg?width=300')
    ).toBe('https://cdn.shopify.com/s/files/1/0094/2252/files/abc.jpg');
  });

  it('handles store-domain /cdn/shop/files/ paths on any host', () => {
    expect(resolveOriginalImageUrl('https://kith.com/cdn/shop/files/abc.jpg?width=300')).toBe(
      'https://kith.com/cdn/shop/files/abc.jpg'
    );
  });

  it('keeps other parameters (crop) while dropping width', () => {
    expect(
      resolveOriginalImageUrl(
        'https://cdn.shopify.com/s/files/1/1104/4168/files/shoe.jpg?v=1&width=1024&crop=center'
      )
    ).toBe('https://cdn.shopify.com/s/files/1/1104/4168/files/shoe.jpg?v=1&crop=center');
  });

  it('is idempotent and leaves width-less URLs alone', () => {
    const original = 'https://cdn.shopify.com/s/files/1/1104/4168/files/shoe.png?v=1751900449';
    expect(resolveOriginalImageUrl(original)).toBe(original);
    const bare = 'https://cdn.shopify.com/s/files/1/1104/4168/files/shoe.png';
    expect(resolveOriginalImageUrl(bare)).toBe(bare);
  });

  it('does not touch lookalike hosts or non-CDN paths', () => {
    const lookalike = 'https://cdn.shopify.com.evil.com/s/files/abc.jpg?width=300';
    expect(resolveOriginalImageUrl(lookalike)).toBe(lookalike);
    const otherPath = 'https://example.com/images/abc.jpg?width=300';
    expect(resolveOriginalImageUrl(otherPath)).toBe(otherPath);
  });
});
