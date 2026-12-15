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

/** Upgrade a size-capped zhimg / hdslb URL to its original-resolution variant. */
export function resolveOriginalImageUrl(url: string): string {
  try {
    const u = new URL(url);
    if (u.hostname === 'hdslb.com' || u.hostname.endsWith('.hdslb.com')) {
      if (!HDSLB_PROCESSING_SUFFIX.test(u.pathname)) return url;
      u.pathname = u.pathname.replace(HDSLB_PROCESSING_SUFFIX, '');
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
