# Edge Add-ons 认证说明（Notes for certification）— v1.2.17

> 使用说明：Edge Partner Center → Submit your extension → "Does a tester need credentials…" 选 **Yes** → 把下面分隔线内全文粘贴进 Notes for certification（限额 2,000；本稿 1,843 字符）。
> 本次 1.2.16 → 1.2.17：无新增权限；一个新弹层（面板内的快捷键速查表，纯本地 UI，不请求任何数据）；其余是面板内文案与下载重试。
> 与 v1.2.16 存底相比：WHAT'S NEW 换成键盘导航 / 空状态 / 重试的三条可复现路径；限额四项、遥测披露、试用路径未改。
> 线上基线：Edge 商店 2026-12-02 实测为 1.2.16（lastUpdate 2026-12-02 16:12），因此只叙述 1.2.17 的增量。
> Firefox 相关的运行时守卫只在不支持 sidePanel 的浏览器上生效，Edge 支持该 API，面板行为与 1.2.16 完全一致。

---

Image Harvest is free with optional Pro (7-day trial, paid license). No accounts or credentials are needed; this note explains how to reach gated areas.

TRIAL (Pro access for testers):
The 7-day Pro trial starts AUTOMATICALLY on install — no account or payment needed. Full Pro access is immediate; the header shows days remaining.

FREE-TIER LIMITS (after a trial expires; matches our listing):

- ZIP batch download: 30 images per batch (Pro: unlimited)
- Deep Scan: 3 per day (Pro: unlimited)
- Reverse search: Google + TinEye (Pro: + Baidu, Yandex)
- AI tags: monthly quota (Pro: unlimited)

WHAT'S NEW IN v1.2.17 (test path):

No new permissions. Scanning, filtering and downloading behave exactly as before. This build adds keyboard navigation inside the panel and makes two existing states more helpful.

1. Keyboard navigation. With the Image Harvest panel open, J / K move the focus between image cards, Space toggles the focused card, / jumps to the URL filter and ? opens a shortcuts cheat sheet (a small in-panel dialog; the same list is reachable from Settings → "In-panel shortcuts").

2. Empty state. Open a page with no images: the panel now suggests lazy loading and offers a one-click Deep Scan. After a Deep Scan still finds nothing, it says the page has no downloadable images and stops offering the scan.

3. Retry failed downloads. If some images in a batch ZIP fail to download, the summary toast shows how many succeeded vs. failed and carries a "Retry N" button that re-downloads only the failed items. The ZIP's \_failed.txt lists the reason next to each failed URL.

TELEMETRY DISCLOSURE:
Anonymous aggregate counters only (event names and counts; no URLs, content or personal data), sent to our endpoint to find bugs. ON by default; turn OFF in Settings.

Privacy policy: https://image-harvest.kyriewen.cn/privacy
