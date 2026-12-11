// CDN domains whose hotlink protection is handled by the DNR Referer rule
// (background/hotlink-referer.ts). chrome.downloads bypasses DNR, so single
// downloads from these domains must fetch the blob through the extension
// (fetch is DNR-covered) instead of handing the raw URL to the downloads API.
export const HOTLINK_REQUEST_DOMAINS = ['sinaimg.cn'];

/** Whether the URL points at a hotlink-protected CDN domain (subdomains included). */
export function isHotlinkProtectedUrl(url: string): boolean {
  try {
    const host = new URL(url).hostname;
    return HOTLINK_REQUEST_DOMAINS.some((d) => host === d || host.endsWith('.' + d));
  } catch {
    return false;
  }
}
