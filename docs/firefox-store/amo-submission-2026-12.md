# AMO（addons.mozilla.org）上架材料 — v1.2.20

> 状态：**已提交 1.2.20，等待审核（2026-12-07）**。截图上传与审核结论回填到 §8。
> 依据：`docs/firefox-store/spike-2026-12-02.md`（技术差异与合规）、`docs/edge-store/certification-notes-v1.2.20.md`（试用路径与限额口径）。
> 与 CWS / Edge 的差异只有一处：Firefox 没有 `sidePanel`，扩展以 **popup** 打开；因此所有文案、截图、审核备注里的「面板」都指 popup。

---

## 1. 前置（owner 手动，一次性）

- [ ] 登录 `addons.mozilla.org/developers` 完成开发者注册（需填一次基本信息，之后提交不再重复）
- [ ] 确认 `gecko.id` 唯一：manifest 已预置 `image-harvest@kyriewen.cn`。若 AMO 报该 id 已被占用，改 id 后 **同时** 改 `manifest.config.ts` 的 `browser_specific_settings.gecko.id` 与本文件
- [ ] 决定首次提交形态（见下表）

| 形态             | 作用                                           | 建议                                                              |
| ---------------- | ---------------------------------------------- | ----------------------------------------------------------------- |
| Unlisted（自签） | 只签名、不上架，用于在正式版本上验证签名后的包 | 可跳过：§5 实机矩阵已用未签名包跑完 7 项，签名不改变运行时行为    |
| Listed（上架）   | 公开上架，走人工审核                           | **首选**。直接 listed，审核等待本身就是唯一的阻塞，先把它排进队列 |

---

## 2. 上传产物

```bash
cd image-harvest
npm run build:firefox && npm run zip:firefox   # 产物：image-harvest-firefox-v1.2.20.zip
```

- 现成文件：本机构建产物 `image-harvest-firefox-v1.2.20.zip`（1,232,905 B，112 个文件，已排除 `.vite/` 与 `.DS_Store`）。该包已挂到 Release `v1.2.20`（`release.yml` 只构建 Chrome 包，Firefox 包是手动上传的），下载地址 `https://github.com/zbw-zbw/image-harvest/releases/download/v1.2.20/image-harvest-firefox-v1.2.20.zip`，与本机构建字节一致，传任一份均可
- AMO 接受 zip，不接受 crx
- 上传前解包核对（grep 一次即可，别靠记忆）：

| 检查点                      | 期望值                                                                                                   |
| --------------------------- | -------------------------------------------------------------------------------------------------------- |
| `manifest.json` 份数        | 1（`.vite/` 已由打包脚本排除）                                                                           |
| `version`                   | 1.2.20                                                                                                   |
| `browser_specific_settings` | `gecko.id = image-harvest@kyriewen.cn`、`strict_min_version = 140.0`、`data_collection_permissions` 存在 |
| `background`                | `scripts: ["service-worker-loader.js"]` + `type: module`，**无** `service_worker`                        |
| `side_panel` / `sidePanel`  | 都不存在                                                                                                 |
| `permissions`               | 8 项（Chrome 版是 9 项，少的就是 `sidePanel`）                                                           |
| `web_accessible_resources`  | 无 `use_dynamic_url`                                                                                     |

> 改动了代码必须重新出包并重走本表；版本号与 manifest 不一致会被校验器直接拒。

---

## 3. Listing 字段（可直接粘贴）

| 字段               | 值                                                                                                                             | 说明                                                                                                                              |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| Name               | `Image Harvest - Batch Image Downloader`                                                                                       | 39 字符，与 CWS 同名，保持品牌一致                                                                                                |
| Summary            | `Batch and bulk image downloader. Finds every image on a page, saves as ZIP, multi-tab extract, AI tags, duplicate detection.` | 124 字符（AMO 限额 250），真源是 `_locales/en/messages.json` 的 `extDesc`                                                         |
| Description        | `docs/chrome-store/description/description-en.md` 全文原样粘贴                                                                 | 纯文本即可；emoji 小标题在 AMO 描述页能正常显示，无需改写成 HTML                                                                  |
| Category           | **Download Management** + **Photos, Music & Videos**                                                                           | Firefox 分类上限 2，两个都选；分类页已核存在                                                                                      |
| Requires payment   | 勾 **Yes**                                                                                                                     | 拍板结论：Pro（无限 ZIP / Deep Scan / 多引擎反查 / AI 标签）需付费解锁，免费额度只是受限可用；描述里已写明 free with optional Pro |
| Experimental       | 不勾                                                                                                                           | 正式版                                                                                                                            |
| Android categories | 留空                                                                                                                           | Firefox 版不支持 Android                                                                                                          |
| Tags               | `image downloader`, `batch download`, `bulk images`, `image extractor`, `save images`, `zip`, `lazy load`, `webp`              | 8 个；上限以提交页为准                                                                                                            |
| License            | MIT                                                                                                                            | 与仓库 `LICENSE` 一致                                                                                                             |
| Homepage           | `https://image-harvest.kyriewen.cn`                                                                                            |                                                                                                                                   |
| Support            | `support@kyriewen.cn`（Support site 留官网 `https://image-harvest.kyriewen.cn/faq`）                                           | 官网没有独立的 /support 路由                                                                                                      |
| Privacy            | `https://image-harvest.kyriewen.cn/privacy`                                                                                    | AMO 要求必填                                                                                                                      |

---

## 4. 截图（1280×800 PNG）

现有 `assets/screenshots/*-1280.png` 全部是 1280×800，可直接用。建议 6 张、按此顺序：

| #   | 文件                    | 覆盖的功能点                                        |
| --- | ----------------------- | --------------------------------------------------- |
| 1   | `amo-hero-1280.png`     | 首图：左文右 popup，`Free · Chrome, Edge & Firefox` |
| 2   | `popup-1280.png`        | popup 开在真实页面上（未加字）                      |
| 3   | `default-1280.png`      | 扫描结果网格 + 筛选条                               |
| 4   | `deepscan-1280.png`     | Deep Scan（懒加载）                                 |
| 5   | `batch-select-1280.png` | 多选 + 批量下载                                     |
| 6   | `filters-1280.png`      | 尺寸 / 格式 / 布局筛选                              |
| 7   | `ai-tags-1280.png`      | AI 标签与按标签筛选                                 |

- **不要用 `hero-1280.png`**：图内是侧栏造型、文案只写 `Chrome & Edge`。AMO 用 `amo-hero-1280.png`（`python3 scripts/make-cws-hero.py` 生成，右图是真实 popup 裁切，见 `POPUP_CROP`）
- 不是一定要 7 张，AMO 上限 10 张；首图定稿再看要不要砍
- 其余 6 张（popup / default / deepscan / batch-select / filters / ai-tags）是纯面板 UI，两个浏览器一致，不需要重做

---

## 5. 数据收集与隐私（表单答案）

manifest 已声明（`manifest.config.ts`，Firefox 分支）：

```json
"data_collection_permissions": {
  "required": ["none"],
  "optional": ["technicalAndInteraction"]
}
```

- **实际发送**（`shared/telemetry.ts` 顶部契约）：截断的 SHA-256 install id、扩展版本、界面语言、套餐标记、白名单事件名与白名单属性
- **不发送**：URL、页面标题、图片地址、用户输入文本、IP（服务端取国家后即丢弃）
- **关闭路径**：Firefox 140+ 安装/更新时由浏览器内建同意面板展示，用户在 `about:addons → 权限 → 数据收集` 关闭后，`dataCollectionGranted()` 返回 false，遥测立即静默（不缓冲、不重试、不落盘）
- 这份声明与隐私政策页口径一致，无需在 AMO 表单里另填一套

---

## 6. 审核备注（Notes to reviewer，英文，可直接粘贴）

> 少于 2,000 字符（Edge 限额内，两个商店可共用一份）。与 Edge 版差异：把「侧边栏」全部换成「popup」，并补了 `web-ext lint` 剩余 warning 的解释——AMO 审核员一定会看这些。

```
Image Harvest is free with optional Pro (7-day trial, paid license). No accounts or credentials are needed. Firefox has no chrome.sidePanel, so the extension opens in a popup instead of a side panel; "panel" below means that popup.

TRIAL: the 7-day Pro trial starts automatically on install, no account or payment. Full Pro access is immediate.

FREE-TIER LIMITS (after the trial expires):
- ZIP batch download: 30 images per batch (Pro: unlimited)
- Deep Scan: 3 per day (Pro: unlimited)
- Reverse search: Google + TinEye (Pro: adds Baidu and Yandex)
- AI tags: monthly quota (Pro: unlimited)

HOW IT WORKS: the popup scans the active tab for images (img/srcset/picture, CSS backgrounds, Shadow DOM, iframes). Users select images and save them individually or as one ZIP. Everything runs locally; downloads use blob URLs handed to the downloads API.

DATA COLLECTION: the manifest declares required ["none"] and optional ["technicalAndInteraction"]. Only event names and counts, extension version, UI locale, plan tag and a truncated SHA-256 of a random locally generated install id (for deduplication) are sent. No URLs, page content, images or personal data. Firefox 140+ shows the built-in consent prompt; turning data collection off in about:addons stops all transmission.

REMOTE CONFIG: the extension fetches a JSON file of quota numbers from our own domain. It is data, not code, and cannot be executed.

web-ext lint reports 0 errors. Remaining warnings are expected:
- chrome.sidePanel references sit behind a runtime guard (typeof chrome.sidePanel !== 'undefined'); Firefox never takes that branch.
- background.service_worker is ignored by Firefox; the same ES module loader is declared in background.scripts.
- jszip's Function constructor: unmodified npm library, used only to build ZIPs from local data.
- innerHTML assignments: local template strings and inline SVG icons only; no page or remote content is injected.

Privacy policy: https://image-harvest.kyriewen.cn/privacy
```

---

## 7. 源码提交（必做，不是可选）

官方要求：用打包器 / 压缩过的代码必须提供源码与构建说明，否则审核员无法评估、可能直接拒（`extensionworkshop.com/documentation/publish/source-code-submission/`）。我们的产物是 Vite 打包 + minify，属于该范围。

提交内容：

1. 勾选「This add-on contains minified, generated or otherwise unreadable code」（向导原文：Does your add-on contain minified, generated or otherwise unreadable code? → Yes）
2. 源码包已生成：`image-harvest-src-v1.2.20.zip`（22,585,246 B，473 个文件）= tag `v1.2.20` 的 `git archive` + 包内根目录一份 `AMO_BUILD.md`
3. `AMO_BUILD.md` 的真源是 `docs/firefox-store/amo-build-instructions.md`，写了审核员重建要用到的三件事：Node/npm 版本与命令序列、Firefox 产物与 Chrome 产物的两处 manifest 差异、以及包内唯一无法逐字节复现的文件（crxjs 生成的孤立 `.map`，名字随构建目录深度变化，无代码引用）
4. 重建已验证（实跑，非纸面）：源码包解到临时目录 → `npm ci`（不加 `--legacy-peer-deps` 也退出 0）→ `npm run build:firefox`，产物与提交包的**文件列表和哈希一致**，差异仅打包时排除的 `.vite/manifest.json` 与上述 `.map`
5. 需要重新生成源码包时：

```bash
git archive --format=zip --prefix=image-harvest-v1.2.20/ -o /tmp/base.zip v1.2.20
cd /tmp && unzip -q base.zip
cp <repo>/docs/firefox-store/amo-build-instructions.md image-harvest-v1.2.20/AMO_BUILD.md
zip -qr <repo>/image-harvest-src-v1.2.20.zip image-harvest-v1.2.20
```

> `dist-firefox/` 只多两处 Firefox 专属改动，都在 `vite.config.ts` 的 `firefoxManifestFixupsPlugin` 里：补 `background.scripts`、删 `web_accessible_resources[*].use_dynamic_url`。审核员若问产物与源码差异，指这一处。
> 若提交页另有说明输入框，粘 `AMO_BUILD.md` 的 Build 段即可，不要与包内版本写成两套说法。

---

## 8. 提交流程与记录

1. Submit a New Add-on → 上传 zip → 等校验报告（预期 0 error / 约 32 warnings，与 spike §3.2 记录一致）
2. 上传源码 + 构建说明（§7）
3. 填 listing（§3）；截图（§4）在提交后进 Edit Product Page 上传，提交向导里没有这一步
4. 粘贴审核备注（§6）
5. Submit for Review → 回填下表
6. 过审前公开页与 API 都返回 404（`https://addons.mozilla.org/api/v5/addons/addon/image-harvest/`），404 属正常，不代表提交失败。注意实际分配的 slug 是 `image-harvest`，不是提交时拟的 `image-harvest-batch-image-downloader`（后者一直 404）

| 日期       | 版本   | 形态   | 状态             | 备注                                                                                                                                                                                          |
| ---------- | ------ | ------ | ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| —          | 1.2.19 | Listed | 未提交           | 被 1.2.20 取代：该版本侧栏无遥测开关，与描述不一致                                                                                                                                            |
| 2026-12-07 | 1.2.20 | Listed | 等待审核         | 首个提交版本：遥测开关 + Firefox 授权申请 + 披露修正；源码包 `image-harvest-src-v1.2.20.zip` 已传，**截图待上传**；slug 拟 `image-harvest-batch-image-downloader`（实际分配 `image-harvest`） |
| 2026-12-15 | 1.2.21 | Listed | 被 1.2.22 取代   | 同日提审，线上已被 1.2.22 取代                                                                                                                                                                |
| 2026-12-15 | 1.2.22 | Listed | 已上架（public） | 2026-12-16 API 实测：current_version 1.2.22，file created 2026-12-15 19:23（UTC+8），ADU 1 / 0 评分；公开页 `https://addons.mozilla.org/firefox/addon/image-harvest/`                         |
| 2026-12-16 | 1.2.24 | Listed | 已上架（public） | 2026-12-17 回填：用户告知审核通过 + API 实测 current_version 1.2.24 / public（详见 `docs/edge-store/submission-checklist.md` 提交记录）；1.2.23 未单独提交，被 1.2.24 取代                    |
| 2026-12-21 | 1.2.25 | Listed | 已上架（public） | 2026-12-23 API 实测：current_version 1.2.25，file created 2026-12-21 13:52（UTC+8），ADU 1；Pro AI 额度显示修复版，当日提审当日过审                                                           |

---

## 9. 两个口径风险（1.2.20 已修）

- **商店描述与真实行为不一致（已修）**：v1.2.19 及以前的完整描述写 `no identifiers`，并声称可在 Settings 关闭遥测，但遥测带截断的 install-id 哈希、侧栏也无该开关。1.2.20 做了两件事：`settings_telemetry` 开关在 设置 → 隐私 下重新上线（改动即生效，写 `telemetryOptIn`，不进 Save 路径）；15 语言描述与隐私页同时改为「随机安装 ID，在设备上哈希、只用于去重计数」。Firefox 侧另外仍受 `about:addons` 的 data_collection 授权约束，两者任一关掉即静默。
- **首图写着 `Free · Chrome & Edge`（已重做）**：`assets/screenshots/amo-hero-1280.png` 只写 `Free · Chrome · Edge · Firefox`，AMO 用这张，CWS/Edge 继续用 `hero-1280.png`。
