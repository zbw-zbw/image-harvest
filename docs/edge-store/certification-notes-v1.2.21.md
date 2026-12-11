# Edge Add-ons 认证说明（Notes for certification）— v1.2.21

> 使用说明：Edge Partner Center → Submit your extension → "Does a tester need credentials…" 选 **Yes** → 把下面分隔线内全文粘贴进 Notes for certification（限额 2,000；本稿正文 1,821 字符）。
> 本次 1.2.20 → 1.2.21：微博 403 两连修 + 知乎原图下载 + 免费层围墙改 inline 卡片。**新增一个权限** `declarativeNetRequestWithHostAccess`（仅给 sinaimg.cn 设 Referer，复用既有 host 权限、无新安装警告），notes 必须如实披露。
> 遥测披露段与 `docs/PRIVACY.md` §3.2、15 语言商店描述同口径：随机安装 ID 在设备上哈希、只用于去重计数。
> 本稿替代 `certification-notes-v1.2.20.md`（仍需保留，供 1.2.20 的提交记录追溯）。

---

Image Harvest is free with optional Pro (7-day trial, paid license). No accounts or credentials are needed; this note explains how to reach gated areas.

TRIAL (Pro access for testers):
The 7-day Pro trial starts AUTOMATICALLY on install — no account or payment needed. Full Pro access is immediate; the header shows days remaining.

FREE-TIER LIMITS (after a trial expires; matches our listing):

- ZIP batch download: 30 images per batch (Pro: unlimited)
- Deep Scan: 3 per day (Pro: unlimited)
- Reverse search: Google + TinEye (Pro: + Baidu, Yandex)
- AI tags: monthly quota (Pro: unlimited)

WHAT'S NEW IN v1.2.21 (test path):

1. Weibo fix. Images on weibo.com previously failed with 403. Extension requests now send a Weibo Referer to the sinaimg.cn CDN. Test: open a weibo.com feed, scan, download one image and a ZIP — both save real JPEG files.
2. Zhihu originals. On zhihu.com, downloads now fetch the original-resolution file instead of the 1440px-wide page variant.
3. Free-plan walls are now inline cards: the empty panel shows the daily Deep Scan allowance, and selecting more than 30 images offers "save first 30 / upgrade" instead of a vanishing warning.

NEW PERMISSION: declarativeNetRequestWithHostAccess. Used only to set the Referer header on requests to sinaimg.cn (Weibo's image CDN) so image downloads are not rejected with 403. It reuses the existing host access and adds no new install warning. No other permission changes.

TELEMETRY DISCLOSURE:
Anonymous aggregate counters only (event names and counts, extension version, UI language, plan tag) plus a random install ID that is hashed on the device and used only to count each install once — no URLs, no page content, no personal data. ON by default; turn OFF in Settings → Privacy.

Privacy policy: https://image-harvest.kyriewen.cn/privacy
