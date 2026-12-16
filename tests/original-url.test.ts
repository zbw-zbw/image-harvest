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

describe('resolveOriginalImageUrl (sinaimg)', () => {
  it('upgrades orj360 feed thumbnails to large', () => {
    expect(
      resolveOriginalImageUrl(
        'https://wx2.sinaimg.cn/orj360/0033ImPzly1ik2jc54d09j61v20qu19v02.jpg'
      )
    ).toBe('https://wx2.sinaimg.cn/large/0033ImPzly1ik2jc54d09j61v20qu19v02.jpg');
  });

  it('upgrades mw690, thumb150, square and bmiddle variants', () => {
    expect(resolveOriginalImageUrl('https://wx1.sinaimg.cn/mw690/abc.jpg')).toBe(
      'https://wx1.sinaimg.cn/large/abc.jpg'
    );
    expect(resolveOriginalImageUrl('https://wx3.sinaimg.cn/thumb150/abc.jpg')).toBe(
      'https://wx3.sinaimg.cn/large/abc.jpg'
    );
    expect(resolveOriginalImageUrl('https://wx4.sinaimg.cn/square/abc.jpg')).toBe(
      'https://wx4.sinaimg.cn/large/abc.jpg'
    );
    expect(resolveOriginalImageUrl('https://wx2.sinaimg.cn/bmiddle/abc.jpg')).toBe(
      'https://wx2.sinaimg.cn/large/abc.jpg'
    );
  });

  it('upgrades crop segments and keeps the signature query string', () => {
    expect(
      resolveOriginalImageUrl(
        'https://tvax4.sinaimg.cn/crop.0.0.1018.1018.180/0033ImPzly8h8vgemh8kxj60sa0sadgw02.jpg?KID=imgbed,tva&Expires=1797402015&ssig=2A9ug%2BsciF'
      )
    ).toBe(
      'https://tvax4.sinaimg.cn/large/0033ImPzly8h8vgemh8kxj60sa0sadgw02.jpg?KID=imgbed,tva&Expires=1797402015&ssig=2A9ug%2BsciF'
    );
  });

  it('upgrades png and webp the same way', () => {
    expect(resolveOriginalImageUrl('https://wx1.sinaimg.cn/orj360/abc.png')).toBe(
      'https://wx1.sinaimg.cn/large/abc.png'
    );
    expect(resolveOriginalImageUrl('https://wx1.sinaimg.cn/mw1024/abc.webp')).toBe(
      'https://wx1.sinaimg.cn/large/abc.webp'
    );
  });

  it('is idempotent on large and original', () => {
    const large = 'https://wx2.sinaimg.cn/large/abc.jpg';
    const original = 'https://wx2.sinaimg.cn/original/abc.jpg';
    expect(resolveOriginalImageUrl(large)).toBe(large);
    expect(resolveOriginalImageUrl(original)).toBe(original);
  });

  it('never upgrades gif (unverified, same caution as zhimg)', () => {
    const gif = 'https://wx2.sinaimg.cn/orj360/abc.gif';
    expect(resolveOriginalImageUrl(gif)).toBe(gif);
  });

  it('leaves static asset paths and lookalike hosts alone', () => {
    const asset = 'https://h5.sinaimg.cn/upload/108/1866/2022/11/02/svip_4.png';
    expect(resolveOriginalImageUrl(asset)).toBe(asset);
    const lookalike = 'https://wx2.sinaimg.cn.evil.com/orj360/abc.jpg';
    expect(resolveOriginalImageUrl(lookalike)).toBe(lookalike);
  });
});
