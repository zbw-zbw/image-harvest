// zhimg.com caps image width via filename suffixes (_b / _720w / _1440w);
// _r serves the original resolution in the same format. Verified 2026-12-11:
// jpg/jpeg/png/webp all return 200 image/*, gif returns 400 — never upgrade
// gif. URLs carry no signature, so rewriting the suffix is safe; the query
// string (e.g. ?source=) is preserved.
const ZHIMG_CAPPED_SUFFIX = /_(?:b|720w|1440w)\.(jpe?g|png|webp)$/i;

/** Upgrade a size-capped zhimg URL to its original-resolution (_r) variant. */
export function resolveOriginalImageUrl(url: string): string {
  try {
    const u = new URL(url);
    if (u.hostname !== 'zhimg.com' && !u.hostname.endsWith('.zhimg.com')) return url;
    if (!ZHIMG_CAPPED_SUFFIX.test(u.pathname)) return url;
    u.pathname = u.pathname.replace(ZHIMG_CAPPED_SUFFIX, '_r.$1');
    return u.toString();
  } catch {
    return url;
  }
}
