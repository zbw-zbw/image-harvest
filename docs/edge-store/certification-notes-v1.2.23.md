# Edge Add-ons 认证说明（Notes for certification）— v1.2.23

> 使用说明：Edge Partner Center → Submit your extension → "Does a tester need credentials…" 选 **Yes** → 把下面分隔线内全文粘贴进 Notes for certification（限额 2,000；本稿正文 1,928 字符）。
> 本次 1.2.22 → 1.2.23：两项用户可感知变化——Shopify 与微博下载自动升原分辨率。**无新增权限、无新界面**。
> 遥测披露段与 `docs/PRIVACY.md` §3.2、15 语言商店描述同口径：随机安装 ID 在设备上哈希、只用于去重计数。
> 本稿替代 `certification-notes-v1.2.22.md`（仍需保留，供 1.2.22 的提交记录追溯）。

---

Image Harvest is free with optional Pro (7-day trial, paid license). No accounts or credentials are needed; this note explains how to reach gated areas.

TRIAL (Pro access for testers):
The 7-day Pro trial starts AUTOMATICALLY on install — no account or payment needed. Full Pro access is immediate; the header shows days remaining.

FREE-TIER LIMITS (after a trial expires; matches our listing):

- ZIP batch download: 30 images per batch (Pro: unlimited)
- Deep Scan: 3 per day (Pro: unlimited)
- Reverse search: Google + TinEye (Pro: + Baidu, Yandex)
- AI tags: monthly quota (Pro: unlimited)

WHAT'S NEW IN v1.2.23 (test path):

1. Shopify originals. Shopify CDN URLs carry a "width" query parameter that caps resolution. Downloads now drop the cap and fetch the full-size source file — single downloads, ZIP batches, collection and Eagle exports alike. Test: open a Shopify product page, scan, download one image and a ZIP — files save at source resolution. Covers cdn.shopify.com and store-domain /cdn/shop/files/ paths.
2. Weibo originals. Feed images are downscaled CDN variants (orj360 / mw690 / cropped thumbnails). Downloads now fetch the "large" original automatically across the same paths. Test: open the weibo.com feed, scan, download one image and a ZIP — files save at source resolution. Signed avatar URLs keep their signature; GIFs unchanged.

No permission changes in this release (same 10 permissions as v1.2.22, including declarativeNetRequestWithHostAccess used only to set a Weibo Referer on sinaimg.cn requests). No new pages or UI.

TELEMETRY DISCLOSURE:
Anonymous aggregate counters only (event names and counts, extension version, UI language, plan tag) plus a random install ID that is hashed on the device and used only to count each install once — no URLs, no page content, no personal data. ON by default; turn OFF in Settings → Privacy.

Privacy policy: https://image-harvest.kyriewen.cn/privacy
