# Edge Add-ons 认证说明（Notes for certification）— v1.2.20

> 使用说明：Edge Partner Center → Submit your extension → "Does a tester need credentials…" 选 **Yes** → 把下面分隔线内全文粘贴进 Notes for certification（限额 2,000；本稿正文 1,371 字符）。
> 本次 1.2.19 → 1.2.20：无新增权限、无新界面，只恢复一个设置开关并把遥测披露改成真实行为。WHAT'S NEW 按小改动叙述。
> 遥测披露段与 `docs/PRIVACY.md` §3.2、15 语言商店描述同口径：随机安装 ID 在设备上哈希、只用于去重计数。
> 本稿替代 `certification-notes-v1.2.19.md`（仍需保留，供 1.2.19 的提交记录追溯）。

---

Image Harvest is free with optional Pro (7-day trial, paid license). No accounts or credentials are needed; this note explains how to reach gated areas.

TRIAL (Pro access for testers):
The 7-day Pro trial starts AUTOMATICALLY on install — no account or payment needed. Full Pro access is immediate; the header shows days remaining.

FREE-TIER LIMITS (after a trial expires; matches our listing):

- ZIP batch download: 30 images per batch (Pro: unlimited)
- Deep Scan: 3 per day (Pro: unlimited)
- Reverse search: Google + TinEye (Pro: + Baidu, Yandex)
- AI tags: monthly quota (Pro: unlimited)

WHAT'S NEW IN v1.2.20 (test path):

No new permissions; scanning, filtering and downloading are unchanged.

1. Privacy switch. Settings → Privacy now has "Share anonymous usage data". Changing it applies immediately, no Save needed. On Firefox 140+ this is additionally gated by the browser's own data-collection permission: ticking the box asks for it, and declining that prompt returns the box to off.

TELEMETRY DISCLOSURE:
Anonymous aggregate counters only (event names and counts, extension version, UI language, plan tag) plus a random install ID that is hashed on the device and used only to count each install once — no URLs, no page content, no personal data. ON by default; turn OFF in Settings → Privacy.

Privacy policy: https://image-harvest.kyriewen.cn/privacy
