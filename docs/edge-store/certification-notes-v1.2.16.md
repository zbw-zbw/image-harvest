# Edge Add-ons 认证说明（Notes for certification）— v1.2.16

> 使用说明：Edge Partner Center → Submit your extension → "Does a tester need credentials…" 选 **Yes** → 把下面分隔线内全文粘贴进 Notes for certification（限额 2,000；本稿 1,721 字符）。
> 本次 1.2.15 → 1.2.16：无新增权限、无新界面，只改「评价提示」的出现时机。
> 与 v1.2.13 存底相比：WHAT'S NEW 换成评价提示的两条可复现路径；限额四项、遥测披露、试用路径未改。
> 线上基线：Edge 商店 2026-12-02 实测为 1.2.15（lastUpdate 2026-11-26），因此只叙述 1.2.16 的增量，1.2.14 / 1.2.15 已在对审版本里。

---

Image Harvest is free with optional Pro (7-day trial, paid license). No accounts or credentials are needed; this note explains how to reach gated areas.

TRIAL (Pro access for testers):
The 7-day Pro trial starts AUTOMATICALLY on install — no account or payment needed. Full Pro access is immediate; the header shows days remaining.

FREE-TIER LIMITS (after a trial expires; matches our listing):

- ZIP batch download: 30 images per batch (Pro: unlimited)
- Deep Scan: 3 per day (Pro: unlimited)
- Reverse search: Google + TinEye (Pro: + Baidu, Yandex)
- AI tags: monthly quota (Pro: unlimited)

WHAT'S NEW IN v1.2.16 (test path):

No new permissions, no new screens, and scanning or downloading behave exactly as before. This build only changes when the optional "rate this extension" prompt may appear.

1. "Maybe later" is a pause, not a permanent answer. Dismissing the prompt used to silence it for 14 days; it now also comes back after the user has saved 50 more images, whichever happens first. The prompt never blocks a scan or a download, and "Don't ask again" still stops it for good.

2. Verify: open any article, save 50 images to trigger the prompt, choose "Maybe later", then save 50 more images. The prompt returns without waiting 14 days.

3. Also in this build: the 1.2.15 change (after a trial lapses the toolbar icon shows a small "!" once) and 1.2.14 (the prompt first asks "works great / needs work"). None of it changes permissions or data handling.

TELEMETRY DISCLOSURE:
Anonymous aggregate counters only (event names and counts; no URLs, content or personal data), sent to our endpoint to find bugs. ON by default; turn OFF in Settings.

Privacy policy: https://image-harvest.kyriewen.cn/privacy
