// zhimg.com caps image width via filename suffixes (_b / _720w / _1440w);
// _r serves the original resolution in the same format. Verified 2026-12-11:
// jpg/jpeg/png/webp all return 200 image/*, gif returns 400 — never upgrade
// gif. URLs carry no signature, so rewriting the suffix is safe; the query
// string (e.g. ?source=) is preserved.
const ZHIMG_CAPPED_SUFFIX = /_(?:b|720w|1440w)\.(jpe?g|png|webp)$/i;

// hdslb.com (Bilibili) appends an @<params> processing suffix after the real
// extension (.jpg@1192w, .jpg@672w_378h_1c_!web-home-common-cover,
// .jpg@1192w.avif). Verified 2026-12-15: stripping @ and everything after it
// returns the original-resolution file in the source format (also resolves
// the avif variant back to jpg); @2000w caps at the source, never upscales;
// GIFs are never rescaled so stripping is a no-op in bytes. No signature,
// and empty Referer passes — no hotlink fix needed.
const HDSLB_PROCESSING_SUFFIX = /@[^/]+$/;

// Shopify caps width via a width query parameter, on cdn.shopify.com/s/files/
// and on store-domain /cdn/shop/files/ paths alike. Verified 2026-12-15:
// dropping width returns the original-resolution file (width caps at the
// source, never upscales); v is only a cache buster and is kept. AVIF/WebP
// transcoding is Accept-header driven, not URL driven, so a plain fetch
// keeps the source format. Empty Referer passes — no hotlink fix needed.
function isShopifyImage(u: URL): boolean {
  return u.hostname === 'cdn.shopify.com' || u.pathname.startsWith('/cdn/shop/files/');
}

// sinaimg.cn (Weibo) encodes the size variant as the first path segment
// (orj360 / mw690 / thumb150 / square / crop.x.y.w.h.s); large serves the
// original. Verified 2026-12-16 on fresh feed samples: orj360 675x270 ->
// large 2414x966, original byte-identical to large; crop.0.0.1018.1018.180
// -> large with the KID/Expires/ssig query kept returns the full 1018x1018
// source. GIF is never upgraded (unverified, same caution as zhimg). The
// hotlink Referer fix already covers every sinaimg.cn request.
const SINAIMG_CAPPED_SEGMENT =
  /^\/(?:thumb\d+|orj\d+|mw\d+|wap\d+|bmiddle|small|square|crop\.[\d.]+)\//;

/** Upgrade a size-capped zhimg / hdslb / Shopify / sinaimg URL to its original-resolution variant. */
export function resolveOriginalImageUrl(url: string): string {
  try {
    const u = new URL(url);
    if (u.hostname === 'hdslb.com' || u.hostname.endsWith('.hdslb.com')) {
      if (!HDSLB_PROCESSING_SUFFIX.test(u.pathname)) return url;
      u.pathname = u.pathname.replace(HDSLB_PROCESSING_SUFFIX, '');
      return u.toString();
    }
    if (isShopifyImage(u)) {
      if (!u.searchParams.has('width')) return url;
      u.searchParams.delete('width');
      return u.toString();
    }
    if (u.hostname === 'sinaimg.cn' || u.hostname.endsWith('.sinaimg.cn')) {
      if (!SINAIMG_CAPPED_SEGMENT.test(u.pathname)) return url;
      if (/\.gif$/i.test(u.pathname)) return url;
      u.pathname = u.pathname.replace(SINAIMG_CAPPED_SEGMENT, '/large/');
      return u.toString();
    }
    if (u.hostname !== 'zhimg.com' && !u.hostname.endsWith('.zhimg.com')) return url;
    if (!ZHIMG_CAPPED_SUFFIX.test(u.pathname)) return url;
    u.pathname = u.pathname.replace(ZHIMG_CAPPED_SUFFIX, '_r.$1');
    return u.toString();
  } catch {
    return url;
  }
}
