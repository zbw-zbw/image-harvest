# Edge Add-ons 认证说明（Notes for certification）— v1.2.24

> 使用说明：Edge Partner Center → Submit your extension → "Does a tester need credentials…" 选 **Yes** → 把下面分隔线内全文粘贴进 Notes for certification（限额 2,000；本稿正文 1,892 字符）。
> 本次 Edge 线上 1.2.21 → 1.2.24（1.2.22 / 1.2.23 未单独上线 Edge，WHAT'S NEW 按累计叙述，先例见 v1.2.19 稿）：三站原分辨率下载（B 站 / Shopify / 微博）+ 尺寸过滤收敛到工具栏 + 大列表间距修复。**无新增权限**。
> 遥测披露段与 `docs/PRIVACY.md` §3.2、15 语言商店描述同口径：随机安装 ID 在设备上哈希、只用于去重计数。
> 本稿为 2026-12-17 回填存底（owner 已手动提交并过审，Edge lastUpdate 2026-12-16 19:46）；替代 `certification-notes-v1.2.23.md`（仍需保留，供追溯）。

---

Image Harvest is free with optional Pro (7-day trial, paid license). No accounts or credentials are needed; this note explains how to reach gated areas.

TRIAL (Pro access for testers):
The 7-day Pro trial starts AUTOMATICALLY on install — no account or payment needed. Full Pro access is immediate; the header shows days remaining.

FREE-TIER LIMITS (after a trial expires; matches our listing):

- ZIP batch download: 30 images per batch (Pro: unlimited)
- Deep Scan: 3 per day (Pro: unlimited)
- Reverse search: Google + TinEye (Pro: + Baidu, Yandex)
- AI tags: monthly quota (Pro: unlimited)

WHAT'S NEW since v1.2.21 (test path):

1. Original-resolution downloads on three more sites. Bilibili (hdslb), Shopify and Weibo (sinaimg) downloads now fetch the full-size source instead of downscaled CDN variants — single downloads, ZIP batches, collection and Eagle exports alike. Test: open a Shopify product page, scan, download one image and a ZIP — files save at source resolution.
2. Size filtering moved to the toolbar. The Size dropdown now always shows min/max width & height inputs; leave them blank for no limit. Three redundant Settings toggles were removed, and size defaults saved by older versions are cleared on upgrade so nothing filters invisibly. Test: scan any page, open the Size dropdown, set a min width — the grid updates immediately.
3. List-view spacing fix: cards keep consistent spacing even when a page yields 500+ images.

No permission changes (same 10 permissions as v1.2.21). No new pages.

TELEMETRY DISCLOSURE:
Anonymous aggregate counters only (event names and counts, extension version, UI language, plan tag) plus a random install ID that is hashed on the device and used only to count each install once — no URLs, no page content, no personal data. ON by default; turn OFF in Settings → Privacy.

Privacy policy: https://image-harvest.kyriewen.cn/privacy
