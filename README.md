# Image Harvest

<p align="center">
  <strong>English | <a href="./README.zh-CN.md">简体中文</a></strong>
</p>

<p align="center">
  <img src="icons/logo.png" alt="Image Harvest" width="200" height="200">
</p>

<p align="center">
  <strong>Intelligently capture and batch download all images from any webpage.</strong>
</p>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/iecgnjidmogebokcfnejncgnelcepffo">
    <img src="https://img.shields.io/chrome-web-store/v/iecgnjidmogebokcfnejncgnelcepffo?label=Chrome%20Web%20Store&logo=googlechrome&logoColor=white&color=4285F4" alt="Chrome Web Store">
  </a>
  <a href="https://chromewebstore.google.com/detail/iecgnjidmogebokcfnejncgnelcepffo">
    <img src="https://img.shields.io/chrome-web-store/users/iecgnjidmogebokcfnejncgnelcepffo?label=users&color=4285F4" alt="Chrome Web Store users">
  </a>
  <a href="https://chromewebstore.google.com/detail/iecgnjidmogebokcfnejncgnelcepffo">
    <img src="https://img.shields.io/chrome-web-store/rating/iecgnjidmogebokcfnejncgnelcepffo?label=rating&color=4285F4" alt="Chrome Web Store rating">
  </a>
  <a href="https://microsoftedge.microsoft.com/addons/detail/image-harvest-download-/ldcpblieinfbpgachbnnbaphkagfemaj">
    <img src="https://img.shields.io/badge/Edge%20Add-ons-Available-0078D7?logo=microsoftedge&logoColor=white" alt="Microsoft Edge Add-ons">
  </a>
  <a href="https://github.com/zbw-zbw/image-harvest/stargazers">
    <img src="https://img.shields.io/github/stars/zbw-zbw/image-harvest?style=flat&logo=github&color=yellow" alt="GitHub stars">
  </a>
  <a href="https://github.com/zbw-zbw/image-harvest/blob/master/LICENSE">
    <img src="https://img.shields.io/github/license/zbw-zbw/image-harvest?color=green" alt="License MIT">
  </a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Manifest-V3-blue" alt="Manifest V3">
  <img src="https://img.shields.io/badge/Chrome-88%2B-brightgreen?logo=googlechrome&logoColor=white" alt="Chrome 88+">
  <img src="https://img.shields.io/badge/Privacy-First-success" alt="Privacy First">
  <img src="https://img.shields.io/badge/Privacy-Zero%20PII-success" alt="Zero PII">
  <img src="https://img.shields.io/badge/PRs-welcome-brightgreen" alt="PRs welcome">
</p>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/iecgnjidmogebokcfnejncgnelcepffo">
    <strong>🛒 Install from Chrome Web Store</strong>
  </a>
  &nbsp;·&nbsp;
  <a href="https://microsoftedge.microsoft.com/addons/detail/image-harvest-download-/ldcpblieinfbpgachbnnbaphkagfemaj">
    <strong>🧭 Install for Microsoft Edge</strong>
  </a>
  &nbsp;·&nbsp;
  <a href="https://image-harvest.kyriewen.cn">
    <strong>🌐 Visit Website</strong>
  </a>
  &nbsp;·&nbsp;
  <a href="https://image-harvest.kyriewen.cn/pricing">
    <strong>💎 Pricing</strong>
  </a>
  &nbsp;·&nbsp;
  <a href="./docs/README.md">
    <strong>📖 Documentation</strong>
  </a>
  &nbsp;·&nbsp;
  <a href="https://chromewebstore.google.com/detail/iecgnjidmogebokcfnejncgnelcepffo/reviews">
    <strong>⭐ Rate us</strong>
  </a>
</p>

---

## 🎬 Demo

<p align="center">
  <img src="assets/demo/hero.gif" alt="Image Harvest in action" width="720">
</p>

<p align="center">
  <em>Open the side panel on any webpage → smart scan → filter by size/format/layout → batch download as ZIP. All in one click.</em>
</p>

---

## 📖 Documentation

- 🏗️ **[Architecture](./docs/ARCHITECTURE.md)** — Runtime model, IPC protocol, state machines, performance budgets ([中文](./docs/ARCHITECTURE.zh-CN.md))
- 🔒 **[Security Policy](./SECURITY.md)** — Vulnerability reporting, trust boundaries, permission justifications ([中文](./SECURITY.zh-CN.md))
- 🛡️ **[Privacy Policy](./docs/PRIVACY.md)** — Data handling, privacy details, user controls ([中文](./docs/PRIVACY.zh-CN.md))
- 🤝 **[Contributing](./CONTRIBUTING.md)** — Dev setup, coding standards, PR process ([中文](./CONTRIBUTING.zh-CN.md))
- 📜 **[Code of Conduct](./CODE_OF_CONDUCT.md)** — Community guidelines ([中文](./CODE_OF_CONDUCT.zh-CN.md))
- 📋 **[Changelog](./CHANGELOG.md)** — Release history
- 🛒 **[Chrome Store Assets](./docs/chrome-store/)** — Listing description & summary (public)
- 🌐 **Website** — [image-harvest.kyriewen.cn](https://image-harvest.kyriewen.cn)

> Product roadmap, marketing strategy, and platform-specific launch content are maintained in a separate private repository and not distributed with this open-source release.
>
> 👉 **Documentation index:** [`docs/README.md`](./docs/README.md)

---

## 🆕 What's New (v1.2.19)

> The fast-changing summary that lives at the top so you don't have to scroll to [CHANGELOG.md](./CHANGELOG.md).

- 🐛 **Pro users no longer get the "Your trial has ended" banner.** The panel used to decide before your license finished verifying, so paying customers saw an upgrade nag for the first second after opening. It now waits for the verification result, and retracts immediately if you activate a license mid-session. Activating a license also retires the banner permanently, so it can't come back if the subscription lapses.
- 💬 **The review ask after a download no longer blocks you.** The first ask after a successful download is a small card beside the download toast instead of a full-screen dialog, so the next batch isn't interrupted. Later reminders still open the dialog.
- ⭐ **Easier to leave a review.** Both READMEs link to the Chrome Web Store and Edge review pages from the top row.

---

## ✨ Features

### 🔍 Smart Image Extraction

- **`<img>` tags** — including `srcset` high-resolution candidates (picks the highest resolution)
- **CSS `background-image`** — inline styles & external stylesheets
- **`<picture>` / `<source>` elements**
- **Same-origin iframe** content extraction
- **Shadow DOM** traversal
- **Live Monitoring** — real-time detection of newly added images via `MutationObserver` _(Pro)_

### 🖼️ Image Display & Management

- **Grid / List view** toggle with 3 density levels (Compact / Standard / Comfortable)
- **Color palette extraction** — displays top 5 dominant colors per image _(Median Cut algorithm)_
- **Perceptual hash (pHash)** based similar image detection _(Pro)_

### 🎛️ Powerful Filtering & Sorting

- **Size filter** — All / Small / Medium / Large / XL / Custom range
- **Format filter** — JPG / PNG / WebP / SVG / GIF / Other (multi-select)
- **Layout filter** — All / Square / Landscape / Portrait / Panorama
- **URL keyword search** — real-time with debounce
- **Smart grouping** — by Domain / Format / Size Range / Tab
- **Sorting** — by size (asc/desc), format, or natural order

### 📥 Download & Export

- **Single image download** — original or converted format
- **Batch ZIP download** — powered by JSZip
- **Format conversion** — PNG / JPG / WebP via Canvas API _(Pro)_
- **Custom naming templates** — `{index}`, `{original}`, `{pageTitle}`, `{pageDomain}`, `{width}`, `{height}`, `{format}`, `{date}` and more _(Pro)_
- **Download progress** modal with progress bar

### 🤖 AI Image Tagging

- **Smart content tags** — AI analyzes each image and generates descriptive tags (e.g. "landscape", "food", "person")
- **Batch tagging** — select multiple images and tag them all at once
- **Tag-based filtering** — search and filter your image list by AI-generated tags
- Free users get a daily quota; Pro users enjoy unlimited tagging

### 🦅 Export to Eagle

- **One-click export** — send images directly to Eagle (the popular design asset manager) with metadata, AI tags, and source URL
- **Batch export** — export all selected images at once
- Free users can export up to 5 images; Pro users enjoy unlimited exports

### ⚡ Batch Operations

- **Batch favorite** — add multiple selected images to your collection at once
- **Batch AI tag** — generate AI tags for all selected images in one click
- **Batch delete** — remove unwanted images from the list in bulk
- Action buttons appear automatically when images are selected

### 🎯 Page Highlight

- Select images in the panel → corresponding images are highlighted on the page
- Auto-scroll to the highlighted image
- Synchronized with panel checkbox state

### ⭐ Image Collection _(Pro)_

- Save images to local IndexedDB with tags, notes, and metadata
- Browse, search, and filter your collection
- Batch export collected images as ZIP

### 🔎 Reverse Image Search

- **Google Images** (free)
- **TinEye** (free)
- **Baidu / Yandex** _(Pro)_

### 🖥️ Dual Display Mode

- **Side Panel** — always-visible alongside the webpage
- **Popup** — classic popup window (620×600px)
- Switch between modes anytime via settings

### 🌗 Theme & Appearance

- **System / Light / Dark** theme support
- Full CSS variable–based theming
- Responsive layout — adapts from side panel minimum to maximum width

---

## 📁 Project Structure

```
image-harvest/
├── manifest.config.ts         # Typed MV3 manifest (consumed by @crxjs/vite-plugin)
├── vite.config.ts             # Vite + crxjs config
├── tsconfig.json              # TypeScript config
├── package.json
├── README.md                  # English README (you are here)
├── README.zh-CN.md            # Chinese README
├── CHANGELOG.md               # Release history
├── docs/                      # Documentation
├── background/                # Service Worker (TypeScript ES modules)
│   ├── index.ts               # Main entry, message routing
│   ├── utils.ts
│   ├── license.ts             # License periodic check (alarms-based)
│   ├── display-mode.ts        # Side panel / popup mode switching
│   ├── injector.ts            # Content script injection
│   ├── extractor.ts           # Image extraction coordination
│   └── reverse-search.ts      # Reverse search proxy
├── content/                   # Content Scripts (single ESM bundle via crxjs)
│   ├── main.ts                # Message handling, primary extraction
│   ├── state.ts               # Module-level shared state
│   ├── utils.ts               # parseSrcset / sendDiscoveredImages / ...
│   ├── monitor.ts             # Live monitoring (MutationObserver)
│   ├── highlight.ts           # Page highlight overlay
│   ├── extract-advanced.ts    # Advanced extraction (stylesheet BG, SVG, canvas, ...)
│   └── shadow-iframe.ts       # Shadow DOM + iframe extraction
├── pages/                     # HTML pages & their TypeScript entries
│   ├── sidepanel.html
│   ├── popup.html
│   ├── popup.ts               # Popup mode detection & height adjustment
│   ├── popup.css              # Popup-specific style overrides
│   ├── reverse-search.html
│   └── reverse-search.ts      # Reverse search logic
├── css/                       # Shared stylesheets (themed via CSS variables)
├── sidepanel/                 # Side panel TypeScript modules (shared with popup)
│   ├── state.ts               # Global mutable state object & DOM refs
│   ├── utils.ts               # Utility functions, settings loader
│   ├── ui.ts                  # Common UI components
│   ├── filter.ts              # Filter & sort logic
│   ├── render.ts              # Image rendering & grouping
│   ├── scan.ts                # Scan overlay, image fetching
│   ├── actions.ts             # Select, highlight, download actions
│   ├── pro-features.ts        # Pro feature modules
│   ├── settings.ts            # Settings, hotkeys, license UI
│   ├── message.ts             # Message handling, keyboard shortcuts
│   └── init.ts                # Initialization entry, event bindings
├── shared/                    # Shared TypeScript modules (single source of truth)
│   ├── types.ts               # Shared interfaces (ImageItem, AppSettings, ...)
│   ├── constants.ts           # Message types, enums, defaults, pricing, license consts
│   ├── storage.ts             # Settings CRUD, display mode
│   ├── utils.ts               # Common utility functions
│   ├── converter.ts           # Image format conversion (Canvas API)
│   ├── naming.ts              # Naming template engine
│   ├── phash.ts               # Perceptual hash algorithm
│   ├── collection.ts          # Collection IndexedDB management
│   ├── color-extract.ts       # Color extraction (Median Cut)
│   └── license.ts             # License validation (remote API + local cache)
├── tests/                     # Vitest *.test.ts (pure helpers under shared/*.ts)
├── icons/                     # Extension icons (PNG, generated from SVG source)
├── assets/                    # Marketing assets
└── scripts/icons/             # Icon-generation scripts
```

### Build & Dev

```bash
npm install                    # one-time setup
npm run dev                    # Vite dev server with HMR (writes dist/ on every save)
npm run build                  # Production build to dist/
npm run typecheck              # tsc --noEmit
npm run lint                   # ESLint
npm test                       # Vitest unit tests
```

To install in Chrome: `chrome://extensions/` → Developer mode → **Load unpacked** → select the `dist/` folder.

---

## 📸 Screenshots

|                   Side Panel Mode                    |                     Popup Mode                     |
| :--------------------------------------------------: | :------------------------------------------------: |
| ![Side Panel](assets/screenshots/sidepanel-1280.png) |    ![Popup](assets/screenshots/popup-1280.png)     |
|   ![Filters](assets/screenshots/filters-1280.png)    |  ![AI Tags](assets/screenshots/ai-tags-1280.png)   |
| ![Similar Dedup](assets/screenshots/dedup-1280.png)  | ![Deep Scan](assets/screenshots/deepscan-1280.png) |

> Screenshots may be added/updated post-launch. See `assets/screenshots/` for the latest assets.

---

## 🚀 Installation

### Option 1: Chrome Web Store (Recommended)

[![Install from Chrome Web Store](https://img.shields.io/badge/Chrome%20Web%20Store-Install%20Image%20Harvest-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)](https://chromewebstore.google.com/detail/iecgnjidmogebokcfnejncgnelcepffo)

1. Visit the [Chrome Web Store listing](https://chromewebstore.google.com/detail/iecgnjidmogebokcfnejncgnelcepffo)
2. Click **Add to Chrome**
3. Pin the extension to your toolbar for quick access

> Enjoying Image Harvest? Please consider [leaving a review](https://chromewebstore.google.com/detail/iecgnjidmogebokcfnejncgnelcepffo/reviews) — it helps a lot for a small solo project. 🙏

### Option 2: Microsoft Edge Add-ons

[![Install from Microsoft Edge Add-ons](https://img.shields.io/badge/Edge%20Add-ons-Install%20Image%20Harvest-0078D7?style=for-the-badge&logo=microsoftedge&logoColor=white)](https://microsoftedge.microsoft.com/addons/detail/image-harvest-download-/ldcpblieinfbpgachbnnbaphkagfemaj)

1. Visit the [Edge Add-ons listing](https://microsoftedge.microsoft.com/addons/detail/image-harvest-download-/ldcpblieinfbpgachbnnbaphkagfemaj)
2. Click **Get**
3. Pin the extension to your toolbar for quick access

> Enjoying Image Harvest? Please consider [leaving a review](https://microsoftedge.microsoft.com/addons/detail/image-harvest-download-/ldcpblieinfbpgachbnnbaphkagfemaj) — it helps a lot for a small solo project. 🙏

### Option 3: From Source (Developer Mode)

1. **Clone the repository**

   ```bash
   git clone https://github.com/zbw-zbw/image-harvest.git
   ```

2. **Open Chrome Extensions page**

   Navigate to `chrome://extensions/`

3. **Enable Developer Mode**

   Toggle the "Developer mode" switch in the top-right corner

4. **Load the extension**

   Click "Load unpacked" and select the `image-harvest` project root directory

5. **Pin the extension**

   Click the puzzle icon in Chrome toolbar and pin "Image Harvest"

---

## 🎮 Usage

### Quick Start

1. Navigate to any webpage with images
2. Click the **Image Harvest** icon in the toolbar (or press `Ctrl+Shift+S` / `⌘+Shift+S`)
3. The extension will automatically scan and display all images found on the page
4. Use filters to narrow down results, select images, and download individually or in bulk

### Keyboard Shortcuts

| Shortcut                     | Action               |
| ---------------------------- | -------------------- |
| `Ctrl+Shift+S` / `⌘+Shift+S` | Toggle Image Harvest |

---

## 💎 Free vs Pro

| Feature                                | Free              | Pro                        |
| -------------------------------------- | ----------------- | -------------------------- |
| Smart image extraction                 | ✅ Full           | ✅ Full                    |
| Filters (size / format / layout / URL) | ✅ Full           | ✅ Full                    |
| Sorting & view modes                   | ✅ Full           | ✅ Full                    |
| Single download                        | ✅ Full           | ✅ Full                    |
| Side Panel / Popup modes               | ✅ Full           | ✅ Full                    |
| Batch ZIP download                     | ⚡ 30/batch       | ✅ Unlimited               |
| Batch URL copy                         | ⚡ 10/batch       | ✅ Unlimited               |
| Eagle export                           | ⚡ 10/batch       | ✅ Unlimited               |
| Batch delete                           | ⚡ 15/batch       | ✅ Unlimited               |
| Batch favorite                         | ⚡ 15/batch       | ✅ Unlimited               |
| Batch highlight                        | ⚡ 3/day          | ✅ Unlimited               |
| Format conversion                      | ⚡ 5/mo           | ✅ PNG / JPG / WebP        |
| Custom naming templates                | ⚡ Default only   | ✅ Full template variables |
| Page highlight                         | ⚡ Single only    | ✅ Batch + auto-scroll     |
| Smart grouping                         | ⚡ None / Format  | ✅ All 5 modes             |
| Live monitoring                        | ⚡ 1/mo           | ✅ Real-time               |
| Similar image detection                | ⚡ 3/mo           | ✅ pHash-based             |
| AI Tags                                | ⚡ 10/mo          | ✅ Unlimited               |
| Image collection                       | ⚡ 10 items       | ✅ Unlimited               |
| Multi-tab extraction                   | ⚡ 3/mo           | ✅ Cross-tab               |
| Reverse image search                   | ⚡ 2 engines      | ✅ 4 engines               |
| Deep scan (auto-scroll)                | ⚡ 3/day          | ✅ Unlimited               |
| Interface languages                    | ✅ EN/中/繁/日/Es | ✅ EN/中/繁/日/Es          |

---

## 💵 Pricing

Image Harvest is **free to use** with optional Pro plans for power users.

| Plan         |  Price | Billing             | Best For                                        |
| ------------ | -----: | ------------------- | ----------------------------------------------- |
| **Free**     |     $0 | Forever             | Casual users — covers 95% of everyday use cases |
| **Monthly**  |  $3.99 | per month           | Trying out Pro features short-term              |
| **Yearly**   | $29.99 | per year (~37% off) | Regular users — best value for ongoing use      |
| **Lifetime** | $49.99 | one-time            | Pay once, use forever — no subscription         |

> 💡 All Pro plans unlock the same features. View the full feature comparison on the [Pricing page](https://image-harvest.kyriewen.cn/pricing).

---

## ⚖️ Why Image Harvest

The Chrome Web Store has dozens of "image downloader" extensions, most released in 2014–2018 and abandoned. Here's how Image Harvest stacks up against the most-installed alternatives — written honestly, including where we lose. The full benchmark methodology is on the [comparison blog post](https://image-harvest.kyriewen.cn/blog/best-image-extractor-chrome).

| Capability                                        | Image Harvest      | Image Downloader (2014) | Imageye            | Fatkun Batch   |
| ------------------------------------------------- | ------------------ | ----------------------- | ------------------ | -------------- |
| Modern lazy-loaded sites (`IntersectionObserver`) | ✅ Yes             | ❌ Static DOM only      | ✅ Yes             | ✅ Yes         |
| Batch ZIP download                                | ✅ 30 free / ∞ Pro | ❌ Single file only     | ✅ With ads        | ✅ Yes         |
| Side Panel + Popup dual mode                      | ✅ Both            | ❌ Popup only           | ❌ Popup only      | ❌ Popup only  |
| Smart filtering (size / format / domain)          | ✅ Full            | ⚡ Size only            | ⚡ Limited         | ✅ Full        |
| Perceptual-hash deduplication                     | ✅ Pro             | ❌                      | ❌                 | ❌             |
| Live monitoring (`MutationObserver`)              | ✅ Pro             | ❌                      | ❌                 | ❌             |
| Multi-tab batch extraction                        | ✅ Pro             | ❌                      | ❌                 | ❌             |
| Custom naming templates                           | ✅ Pro             | ❌                      | ❌                 | ⚡ Limited     |
| Reverse image search (Google + TinEye built-in)   | ✅ Free            | ❌                      | ❌                 | ❌             |
| Privacy-first (no analytics)                      | ✅ Yes             | n/a (unmaintained)      | ⚠️ Ad network      | ✅ Yes         |
| Active maintenance (2026)                         | ✅ Yes             | ❌ Abandoned            | ⚠️ Sporadic        | ⚠️ Sporadic    |
| Free tier                                         | ✅ Permanent       | ✅ Permanent            | ⚡ Ad-supported    | ✅ Permanent   |
| Pro tier with 7-day trial + 30-day refund         | ✅ Yes             | ❌ No Pro tier          | ⚡ No clear refund | ❌ No Pro tier |

**Where we currently lose**: no Firefox port (yet), no video extraction, free-tier ZIP capped at 30 images. Trade-offs we made deliberately so the experience for the 95% use case stays fast and clean.

---

## 🛠️ Tech Stack

| Component          | Technology                          | Rationale                                       |
| ------------------ | ----------------------------------- | ----------------------------------------------- |
| Platform           | Chrome Extension Manifest V3        | Latest extension standard                       |
| UI                 | Preact + HTML/CSS                   | Lightweight reactive components, minimal bundle |
| ZIP packaging      | JSZip                               | Mature, supports blob streaming                 |
| Image extraction   | DOM traversal + `getComputedStyle`  | Accurate runtime background image detection     |
| Perceptual hash    | Canvas API + DCT                    | Pure frontend, no external dependencies         |
| Color extraction   | Canvas API + Median Cut             | Pure frontend, extracts dominant colors         |
| Format conversion  | Canvas API (`toDataURL` / `toBlob`) | Supports PNG / JPG / WebP                       |
| Collection storage | IndexedDB                           | Supports large datasets and Blob storage        |
| Settings storage   | `chrome.storage.local` / `sync`     | Persists user preferences                       |

---

## 🔒 Privacy & Security

- **All processing is local** — image extraction, hashing, color analysis, and format conversion happen entirely in your browser
- **Anonymous usage statistics only** — we collect anonymous feature-usage event counts plus a random install ID hashed on your device (no URLs, no images, no personal data) to improve the product; you can switch this off in Settings → Privacy
- **No third-party trackers** — no Google Analytics, no Mixpanel, no ad networks; telemetry goes only to our own endpoint
- **You're always in control** — telemetry is one switch away from off, and uninstalling the extension wipes every locally-stored byte

---

## 🌐 Website & Support

- **Official Website**: [image-harvest.kyriewen.cn](https://image-harvest.kyriewen.cn)
- **Pricing Page**: [image-harvest.kyriewen.cn/pricing](https://image-harvest.kyriewen.cn/pricing)
- **FAQ**: [image-harvest.kyriewen.cn/faq](https://image-harvest.kyriewen.cn/faq)
- **Support Email**: [support@kyriewen.cn](mailto:support@kyriewen.cn)
- **Bug Reports & Feature Requests**: [GitHub Issues](https://github.com/zbw-zbw/image-harvest/issues)
- **Leave a Review**: [Chrome Web Store Reviews](https://chromewebstore.google.com/detail/iecgnjidmogebokcfnejncgnelcepffo/reviews) · [Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/image-harvest-download-/ldcpblieinfbpgachbnnbaphkagfemaj)

### About the Marketing Website

The marketing site for Image Harvest (landing page, pricing, FAQ, license activation portal) is hosted at [image-harvest.kyriewen.cn](https://image-harvest.kyriewen.cn). Its source code lives in a separate repository and is not part of this open-source extension.

---

## 📜 Changelog

See [CHANGELOG.md](./CHANGELOG.md) for the full release history.

**Latest**: `v1.2.19` — 🐛 Pro users no longer see the "Your trial has ended" upgrade banner (and activating a license now retires it for good), and 💬 the first review ask after a download is a non-blocking card instead of a dialog. See [CHANGELOG.md](./CHANGELOG.md) for the full list.

---

## 📝 License

MIT © [kyriewen](https://github.com/zbw-zbw)
