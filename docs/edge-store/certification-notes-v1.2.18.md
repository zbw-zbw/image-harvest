# Edge Add-ons 认证说明（Notes for certification）— v1.2.18

> 使用说明：Edge Partner Center → Submit your extension → "Does a tester need credentials…" 选 **Yes** → 把下面分隔线内全文粘贴进 Notes for certification（限额 2,000；本稿 1,765 字符）。
> 本次 1.2.17 → 1.2.18：无新增权限、无新界面；两处修复——首次评价邀请改非阻塞底部卡片、付费用户不再被误判为免费用户而看到升级横幅。
> 与 v1.2.17 存底相比：WHAT'S NEW 换成评价卡片 / 横幅时序两条可复现路径；限额四项、遥测披露、试用路径未改。
> 线上基线：Edge 商店 2026-12-02 实测为 1.2.16，1.2.17 已出包待提交。若 1.2.17 未过审就直接提交本包，1.2.17 的键盘导航 / 空状态 / 重试改动也在包内，测试路径见 `certification-notes-v1.2.17.md`。
> README 与官网的评价入口链接不在扩展包内，不写入本 notes。

---

Image Harvest is free with optional Pro (7-day trial, paid license). No accounts or credentials are needed; this note explains how to reach gated areas.

TRIAL (Pro access for testers):
The 7-day Pro trial starts AUTOMATICALLY on install — no account or payment needed. Full Pro access is immediate; the header shows days remaining.

FREE-TIER LIMITS (after a trial expires; matches our listing):

- ZIP batch download: 30 images per batch (Pro: unlimited)
- Deep Scan: 3 per day (Pro: unlimited)
- Reverse search: Google + TinEye (Pro: + Baidu, Yandex)
- AI tags: monthly quota (Pro: unlimited)

WHAT'S NEW IN v1.2.18 (test path):

No new permissions and no new screens. Scanning, filtering and downloading behave exactly as before. Two existing prompts were fixed.

1. Review invitation. After 50 successful downloads we ask for feedback. The first ask that follows a download now renders as a small card at the bottom of the panel instead of a full-screen dialog, so it does not block the next batch. Same three actions as before: thumbs up, thumbs down, close. Thumbs up still opens the store dialog; later reminders still use the dialog.

2. Upgrade banner. The "Your trial has ended" banner was decided before the license check finished, so a paid install could be treated as free and see it. It now waits for the check and hides at once if a license is activated while the panel is open. The free path is unchanged: after the trial expires, a free user still sees the same banner after 5 successful downloads.

TELEMETRY DISCLOSURE:
Anonymous aggregate counters only (event names and counts; no URLs, content or personal data), sent to our endpoint to find bugs. ON by default; turn OFF in Settings.

Privacy policy: https://image-harvest.kyriewen.cn/privacy
