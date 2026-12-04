# Edge Add-ons 认证说明（Notes for certification）— v1.2.19

> 使用说明：Edge Partner Center → Submit your extension → "Does a tester need credentials…" 选 **Yes** → 把下面分隔线内全文粘贴进 Notes for certification（限额 2,000；本稿 1,965 字符）。
> 本次 1.2.16 → 1.2.19：无新增权限。线上两商店均为 1.2.16；1.2.17 只在 CWS 审核、从未提交到 Edge，1.2.18 只出了包未提交，所以这是首个提交的包，WHAT'S NEW 按累计改动叙述（1.2.17 的键盘导航 / 空状态 / 重试 + 1.2.18 的评价卡片与横幅时序 + 1.2.19 的激活后永久关闭）。
> 本稿替代 `certification-notes-v1.2.18.md`（该版只有 GitHub Release，从未用于提交），后者已删除。
> 限额四项、遥测披露、试用路径与 v1.2.17 存底一致。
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

WHAT'S NEW IN v1.2.19 (test path):

No new permissions; scanning, filtering and downloading are unchanged.

1. Keyboard navigation. In the panel, J / K move focus between cards, Space toggles the focused card, / jumps to the URL filter and ? opens a shortcuts cheat sheet (local dialog, also in Settings).

2. Review invitation. After 50 downloads we ask for feedback. The first ask that follows a download is now a small card at the bottom of the panel instead of a full-screen dialog; later reminders still use the dialog. Thumbs up opens the store, thumbs down opens a feedback form.

3. Upgrade banner. The "Your trial has ended" banner used to be decided before the license check finished, so a paid install could briefly be treated as free. It now waits for the check, hides at once when a license is activated, and stays retired after activation. The free path is unchanged: a free user still sees it after 5 downloads.

4. Partial batch failures. When some images in a ZIP fail, the toast reports succeeded vs. failed and offers "Retry N" for the failed ones only; the ZIP's \_failed.txt lists a reason per URL.

TELEMETRY DISCLOSURE:
Anonymous aggregate counters only (event names and counts; no URLs, content or personal data), sent to our endpoint to find bugs. ON by default; turn OFF in Settings.

Privacy policy: https://image-harvest.kyriewen.cn/privacy
