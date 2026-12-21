# Changelog

All notable changes to **Image Harvest** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

<!--
═══════════════════════════════════════════════════════════════════════════════
HOW TO ADD A NEW RELEASE ENTRY
═══════════════════════════════════════════════════════════════════════════════

1. While developing, accumulate notes under the `## [Unreleased]` heading
   below, grouped by the standard Keep a Changelog sections:
     ### ✨ Added       — new features users can see
     ### 🔄 Changed     — changes in existing functionality
     ### ⚠️ Deprecated  — soon-to-be removed features
     ### 🗑️ Removed     — removed features
     ### 🐛 Fixed       — bug fixes
     ### 🔒 Security    — security-related fixes
     ### 🧪 Test Coverage Expansion — test-only changes (project convention)

2. When cutting a release (e.g. v1.0.2):

   a) Bump version in: package.json + manifest.config.ts + CHANGELOG below
   b) Replace `## [Unreleased]` with `## [1.0.2] — YYYY-MM-DD`
   c) Add a fresh `## [Unreleased]` heading at the top with empty subsections,
      so the next cycle has somewhere to write
   d) Update the comparison links at the bottom of this file (if/when added)
   e) Tag the commit:  git tag v1.0.2 && git push --tags
   f) Draft a GitHub Release (Releases → Draft new release → choose tag),
      paste the same changelog section as the release notes
   g) Trigger the Chrome Web Store upload workflow (or upload manually)

3. Audience reminder: end users read this file. Lead with WHAT changed and
   WHY they care, not implementation detail. Save deep technical notes for
   commit messages or PR descriptions.

4. Quick template to copy when starting a new release block:

       ## [X.Y.Z] — YYYY-MM-DD

       ### ✨ Added
       - Short user-facing description.

       ### 🔄 Changed
       - Short user-facing description.

       ### 🐛 Fixed
       - Short user-facing description (link issue # if applicable).

═══════════════════════════════════════════════════════════════════════════════
-->

---

## [Unreleased]

### ✨ Added

### 🔄 Changed

### 🐛 Fixed

---

## [1.2.25] — 2026-12-21

### 🐛 Fixed

- **Correct Pro AI tagging quota in the upgrade dialog & Settings.** The
  side panel and popup showed a stale fallback of 100 tags/month; they now
  display the live Pro allowance (500/month) from remote config.

---

## [1.2.24] — 2026-12-16

### 🐛 Fixed

- **Card spacing in List view with large scans.** Cards no longer stick
  together when a page yields 500+ images — spacing stays consistent at
  any count.

### 🔄 Changed

- **Size filtering lives entirely in the toolbar.** The custom min/max
  width & height inputs are always visible in the Size dropdown — leave
  them blank for no limit. Settings no longer carry a global size default,
  and size defaults saved by older versions are cleared on upgrade so
  nothing filters invisibly.

### 🗑️ Removed

- **Three redundant Settings toggles.** "Specify Download Options", "Enable
  Min Size Filter" and "Enable Max Size Filter" are gone — download options
  are always editable in Settings, and size inputs live in the toolbar.
  Fewer clicks, same capabilities.

---

## [1.2.23] — 2026-12-16

### ✨ Added

- **Shopify product images now download at original resolution.** Shopify's
  CDN caps image width with a `width` query parameter; downloads now drop the
  cap and fetch the full-size source file automatically — single downloads,
  ZIP batches, collection exports and Eagle exports alike. Covers both
  `cdn.shopify.com` URLs and store-domain `/cdn/shop/files/` paths.
- **Weibo images now download at original resolution.** Weibo's CDN serves
  downscaled variants (`orj360` / `mw690` / `thumb150` / cropped thumbnails);
  downloads now fetch the `large` original automatically — single downloads,
  ZIP batches, collection exports and Eagle exports alike. Signed avatar URLs
  keep their signature, and GIFs are untouched.

---

## [1.2.22] — 2026-12-15

### ✨ Added

- **Bilibili images now download at original resolution.** Bilibili's CDN
  serves downscaled page variants (a `@1192w` suffix after the file name,
  often re-encoded as AVIF/WebP); downloads now strip the processing suffix
  and fetch the full-size source file automatically — single downloads, ZIP
  batches, collection exports and Eagle exports alike. GIFs are untouched.

---

## [1.2.21] — 2026-12-11

### ✨ Added

- **Zhihu images now download at original resolution.** Zhihu's CDN caps
  page images at 1440px wide (`_1440w`); downloads now fetch the uncapped
  `_r` original automatically — single downloads, ZIP batches, collection
  exports and Eagle exports alike.
- **The empty panel now says how many Deep Scans are left today.** Free
  plans include 3 deep scans a day, but the empty state only described the
  feature — not the allowance. It now reads “Deep scan: 2 of 3 free runs
  left today”,
  and once the daily allowance is gone the same inline card as the ZIP limit
  takes over with an upgrade button, instead of a warning that disappears
  before you can act on it.
- **The toolbar badge counts down the last three days of a trial.** With 3
  days or fewer left, the extension icon shows `3d` / `2d` / `1d` in amber,
  at most once a day, so the deadline is visible without opening the panel.
  After a trial ends the badge still shows a one-time `!` as before.
- **The status bar says that `?` opens keyboard shortcuts.** The cheat sheet
  has always been there, but nothing on screen pointed at it. A `?` keycap now
  leads the action row and opens it, named for screen readers.
- **The first batch tells you what it did.** Right after your first successful
  download the strip that held the download hint becomes a short result card —
  “Saved 12 images in 4s” — shown once per install, so the first run ends on
  proof the tool worked rather than on a closed toast.

### 🔄 Changed

- **Going over the free 30-image ZIP limit is now a choice.** Selecting more
  than 30 images on a free plan used to end in a warning that vanished on
  its own. An inline card now offers two buttons — save the first 30, or
  upgrade to take all of them.
- **The review nudge asks in place.** Thumbs-up no longer re-opens a full
  modal: the card itself expands a “Write a review” line that goes straight to
  the store page.

### 🐛 Fixed

- **Weibo images no longer fail with 403.** The Weibo CDN checks Referer and
  User-Agent together; extension requests now carry a Weibo Referer, so
  previews and batch downloads from weibo.com work again.
- **Weibo single downloads save real image files.** Downloading one Weibo
  image used to save the CDN's 403 error page as an `.html` file, and opening
  it in a new tab hit the same 403. Both paths now go through the extension's
  own fetch and verify the response is an image.
- **Failed downloads offer a retry.** A single image that failed left only an
  error toast; the toast now carries a Retry that re-downloads that image, the
  same way the ZIP path already retried what it could.
- **The status bar stays on one row at every panel width.** Japanese and other
  long-label locales pushed the action row onto a second line at the 620px
  popup width once the `?` keycap joined it. The tiers are now measured per
  locale (11px labels down to 760px, 10px down to 700px, the `?` keycap hidden
  down to 600px, icon-only below 560px), so the row holds from 400 to 800px in
  all 14 languages; the `?` shortcut itself still works where the keycap is
  hidden.

---

## [1.2.20] — 2026-12-07

### ✨ Added

- **You can switch anonymous usage data off inside the app again.**
  Settings → Privacy now has a “Share anonymous usage data” checkbox that
  takes effect the moment you change it, with no Save step. The store
  listings in all 15 languages and the privacy policy had been promising
  this switch since v1.0.16 removed it.
- **On Firefox the switch asks for the permission it needs.** Firefox 140+
  keeps its own data-collection grant; ticking the box requests it, and if
  you decline the prompt the box goes back off, so it always shows what
  actually happens.

### 🔄 Changed

- **The privacy disclosure now names the install ID.** Anonymous usage data
  has always included a random install ID, hashed on your device and used
  only to count each install once. The listings and the privacy policy said
  "no identifiers"; they now describe what is actually sent.

---

## [1.2.19] — 2026-12-04

### ✨ Added

- **The Firefox package now actually loads.** Firefox has no
  `background.service_worker`, and crxjs rewrote the manifest to that key
  alone, so the background page never started there. The Firefox build now
  adds the `scripts` fallback, declares the AMO-required data-collection
  consent (`technicalAndInteraction`, optional), drops crxjs's Chrome-only
  `use_dynamic_url` (Firefox warned about it on every load) and raises the
  Firefox floor to 140. Chrome and Edge bundles are byte-for-byte unchanged.

### 🐛 Fixed

- **Buying a license now retires the upgrade banner for good.** Activating a
  license through the app now records that the upgrade prompt has been
  answered, so it can't come back later if a subscription lapses. Trial
  starts already did this; direct license activation was missed.

---

## [1.2.18] — 2026-12-03

> Never submitted to a store. Its changes are included in 1.2.19.

### 🔄 Changed

- **The review ask after a download no longer blocks you.** The first time it
  appears after a successful download it is now a small card next to the
  download toast instead of a full-screen dialog, so you can keep going with
  the next batch. Later reminders still open the dialog as before.

### 🐛 Fixed

- **Pro users no longer see the "Your trial has ended" upgrade banner.** The
  panel decided whether to show that banner before your license had finished
  verifying, so every Pro install looked like a free one for the first second
  after opening. The banner now waits for the verification result, and it also
  disappears right away if you activate a license while the panel is open.

### 🧹 Housekeeping

- Both READMEs now link to the store review pages from the top row, and the
  Firefox build output is excluded from lint/format so a local AMO build no
  longer reports thousands of errors on generated files.

---

## [1.2.17] — 2026-12-03

### ✨ Added

- **Groundwork for a Firefox build.** Every side-panel code path is now guarded
  by a runtime capability check, so the same bundle no longer throws on
  browsers without the `sidePanel` API: the popup is the only surface there,
  the "Display in Side Panel" switch is hidden, and the welcome-page CTA opens
  the popup instead. No behaviour change on Chrome or Edge. `npm run
zip:firefox` builds the popup-only AMO package into `dist-firefox/`.

- **Keyboard navigation in the panel.** `J` / `K` move between image cards,
  `Space` toggles the focused card, `/` jumps to the URL filter and `?` opens
  a shortcuts cheat sheet (also reachable from Settings → "In-panel
  shortcuts"). `Enter` (download selected), `Ctrl/⌘ A` and `Esc` keep working
  as before.

### 🔄 Changed

- **Empty state now tells you which "no images" you're looking at.** A first
  scan that finds nothing suggests lazy loading and offers a one-click Deep
  scan; after a deep scan still finds nothing, the copy says the page simply
  has no downloadable images and stops offering the scan. Filtered-to-empty
  and restricted-page states keep their own copy.
- **Partial ZIP failures are recoverable.** When some images fail to download,
  the toast now reports how many succeeded vs. failed and carries a "Retry N"
  button that re-downloads only the failed items. `_failed.txt` in the ZIP now
  lists the reason next to each failed URL.

---

## [1.2.16] — 2026-12-02

### 🔄 Changed

- **"Maybe later" is now a real pause, not a permanent goodbye.** Dismissing the
  review request used to mean it stayed away for 14 days. Most people finish
  their work in a single day, so it never came back for them. Once you have
  saved another 50 images after saying "later", it asks again — because by then
  the answer may honestly be different.

---

## [1.2.15] — 2026-11-26

### ✨ Added

- **The toolbar icon tells you when your free trial has ended.** If the trial
  lapses and you have not upgraded, the icon shows a small `!` once, so you
  can find your way back to the panel without remembering to open it. Opening
  the panel clears it, and it never comes back.

---

## [1.2.14] — 2026-11-26

### 🔄 Changed

- **The review request starts with a simpler question.** Instead of jumping
  straight to "write a store review", the prompt now asks how Image Harvest
  is working for you: "Works great" leads to the review page, while "Needs
  work" opens the feedback form so we can fix what's wrong. The trigger
  (50 saved images) and the "Maybe later" / "Don't ask again" controls are
  unchanged.

---

## [1.2.13] — 2026-11-25

### 🔄 Changed

- **Wide side panels use the width they have.** Two layouts still assumed a
  400px panel: list thumbnails were a fixed 160px strip, so at 600px every
  photo floated in about 120px of empty space on both sides, and the collection
  modal dropped to a single 520px column with a 90px thumbnail stranded in the
  middle. Thumbnails now follow the card's width, and the collection grid fits
  two columns.

---

## [1.2.12] — 2026-11-25

### 🐛 Fixed

- **Batch downloads keep the right count in the finished toast.** When a ZIP
  finished, the panel briefly said "Downloaded 1" no matter how many images you
  had picked, because the download completion from the browser was reported
  again on its own. It now stays at the number you actually downloaded.
- **The Pro comparison cards are readable in the default panel width.** In the
  400px side panel the FREE / PRO badges squeezed each feature description into
  about 100px, so a one-line explanation wrapped to four lines. The badges now
  move to their own row on narrow panels.

### 🔄 Changed

- Every screenshot on the store listing is now a real capture of the extension
  running on a real photo article, instead of a hand-assembled mock-up.

---

## [1.2.11] — 2026-11-24

### 🔄 Changed

- **The free plan now matches what the store listing and pricing page say.**
  ZIP downloads are capped at 30 images per batch and free favorites at 5. The
  built-in fallback used when our remote settings could not be reached was
  still 50 and 10, so a small number of people briefly saw a bigger limit than
  any of our pages promised.

### 🗑️ Removed

- The September quota experiment is retired. There was a group of installs
  capped at 10 images per batch; the cap was raised back to 30 in September,
  and now the experiment code is gone too. Every free user gets the same 30.
  Download attempts over the cap are still reported, just without the
  experimental label.

---

## [1.2.10] — 2026-11-23

### ✨ Added

- **Your trial now tells you what it is doing, while you are using it.** A
  short strip at the top of the side panel recaps the trial on day 3, 5 and
  7 — how many images you downloaded, which Pro tools you actually used, and
  what Pro costs per year. One more strip warns you before the trial ends,
  one appears if you come back after it expired, and after that a single
  weekly reminder (four in total) keeps the door open. All of it happens
  inside the panel: no browser notifications, and downloads are never
  blocked.
- The recap now names the Pro tools the trial used (multi-tab extract,
  duplicate detection, format conversion, …) instead of only counting
  images.

### 🔄 Changed

- The welcome page now states what the free plan includes, so the trial
  starts from a known baseline.
- The "trial over" banner opens the pricing page directly instead of the
  in-panel upgrade dialog — one click to the only place a purchase can
  happen.
- Pro features now stay available for the whole 3-day grace window after a
  trial ends, exactly as the grace banner promises.

### 🐛 Fixed

- **The "trial ends soon" warning now appears for every trial.** Its
  countdown was read from a second license lookup that often came back
  empty, so the warning could stay hidden for an entire trial. It also no
  longer shows during the grace window, where it contradicted the grace
  banner.

### 🧪 Test Coverage Expansion

- New end-to-end coverage for the pre-expiry warning and the grace window,
  and unit tests for the reminder windows and their "one per week, four in
  total" caps (1,844 tests total).

---

## [1.2.9] — 2026-11-23

### 🐛 Fixed

- **The welcome page and the first-run tour now actually appear.** 1.2.7 and
  1.2.8 only changed the order of the install-time setup; the setup itself was
  crashing in the extension's background worker before it could save anything,
  so every new install still opened without a welcome tab and without the
  3-step tour. That crash is fixed at the root.

### 🧪 Test Coverage Expansion

- New end-to-end test loads the packaged extension in a real browser and
  asserts the install-time onboarding flag is written from inside the
  background worker. Unit tests had mocked that module, so they stayed green
  while every real install failed.

---

## [1.2.8] — 2026-11-23

### 🐛 Fixed

- **First-run tour now shows up for every new install, and on time.** The
  install-time setup still waited on an experiment read before writing its
  flag, so a side panel opened right after install could check first and
  never show the 3-step coach. Field data for 2026-11-15: 135 installs, 134
  panel opens, zero tours started. The flag is now written immediately, the
  panel waits for it instead of giving up after one check, and the experiment
  variant is checked by the coach itself — so the tour appears either way.

---

## [1.2.7] — 2026-11-02

### 🐛 Fixed

- **First-run guidance never appeared for most new installs.** The welcome
  page armed the 3-step coach marks only after a chain of storage reads that
  almost never finished before new users closed the tab — field data showed
  2,189+ installs producing single-digit page-view events and zero guided
  flows. The arm is now a single storage write that lands immediately, the
  experiment variant is checked later (in the side panel, which always lives
  long enough), and telemetry events from the welcome page flush before the
  page can close.
- Welcome-page telemetry events shipped with a placeholder version number,
  which made per-version funnel splits blind to this very bug. They now
  carry the real extension version.

---

## [1.2.6] — 2026-10-26

### 🐛 Fixed

- **Guided first-run tour now reliably starts**: the install-time setup could be cut short by the browser before it finished writing its flag — new installs landed in the panel without the 3-step coach marks. The welcome page (opened on every install) now completes the setup itself, so the tour appears on the first panel open as designed.

### ✨ Added

- **Trial value toast**: trial users see "Downloaded N images · X trial days left" on every successful batch download — the countdown now rides the moment of delight instead of living in a separate banner. Localized in all 15 languages.
- **Email-invoice checkout on every plan card** (website): buyers without a PayPal account find the card-payment option directly under each purchase button — before hitting the checkout login wall, not only after being rescued from it.

### 🐛 Fixed

- **Upgrade-modal conversion telemetry**: CTA clicks were logged with a trigger value that didn't match the modal's own shown events, making click-through-rate math impossible — the value domains now align.

### 🧹 Housekeeping

- Declared the website's `invoice_offer_cta_clicked` event in the extension telemetry catalogue so both repositories' event lists stay aligned.

## [1.2.4] — 2026-10-14

### 🐛 Fixed

- **Deep Scan no longer misreports finished pages as stuck**: long pages that had already scrolled to their real bottom could look "stalled" right at the finish line (the progress logic was watching the wrong stability signal). Completion is now detected correctly.
- **Japanese and Korean are fully localized again**: 110 Japanese and 143 Korean strings that had drifted back to English are retranslated, and Korean also gains the 69 messages it had never had (filters, settings, upgrade prompts and more).
- **First-use guidance now shows reliably**: the in-panel coach marks appear the first time a new install opens the side panel. They used to arm only through a button on the welcome tab — one nearly everyone closed within seconds — so the guidance almost never appeared.

---

## [1.2.3] — 2026-10-14

### 🔄 Changed

- **A clearer store listing name**: the Chrome Web Store title is now "Image Harvest - Batch Image Downloader" (ja/ko/es titles updated to the same pattern), naming the category users actually search for instead of a tagline. Same extension, same icon — just easier to find.
- **(website) Uninstall feedback registers instantly**: picking a reason on the farewell page records it the moment you click; the optional follow-up question no longer gates it.

---

## [1.2.2] — 2026-10-13

### ✨ Added

- **A clear next step after every scan**: once the results are on screen, a compact bar sits above the grid — "N images ready to download" with a **Download all** button. No manual selecting needed; close it or complete a download and it steps aside until the next scan brings new images.
- **A proper welcome back for expired trials**: opening the upgrade dialog after your trial ended no longer shows an empty pitch. Instead you get a personal line — "You've saved N images with Image Harvest…" — and a direct path back to the full toolkit.
- **The rating prompt now counts your harvests**: "You've saved N images so far" leads the ask, replacing the generic favor request.

### 🔄 Changed

- **The trial value-moment banner shows at most once a day**: completing several big batches in one day no longer repeats the same celebration over and over.

### 🐛 Fixed

- **Deep Scan no longer stops early on sites that swap image sources**: galleries that replace (not just append) lazy `src` attributes kept the scan moving to their real bottom instead of falsely reading as stalled.
- **A deep scan that finds nothing new now says so calmly**: "Deep scan complete — no new images" replaces the alarming "found 0 new images" phrasing.

### 🌍 i18n

- All new copy ships translated in all 15 supported languages.

### 🧪 Test Coverage Expansion

- 78 new tests pin the five growth changes: nudge-bar lifecycle and telemetry, win-back hero variants, the daily impression cap, the swap-src observer fix, and the personalized rating copy.

---

## [1.2.1] — 2026-10-10

### ✨ Added

- **A nudge at the moment your trial proves its worth**: finish a big batch download (50+ images at once) while your trial is active, and the panel joins the celebration — "Downloaded N images · X days left in your trial" — with a one-click path to keep it all with Pro. It never interrupts the download itself, and it only appears for big harvests (free users never see it).

### 🌍 i18n

- The value-moment banner message is translated into all 15 supported languages.

### 🧪 Test Coverage Expansion

- New component tests pin the banner's lifecycle: no render without a trigger, the correct count/days display, and the CTA's telemetry payload plus upgrade-dialog handoff.

---

## [1.2.0] — 2026-09-22

### ✨ Added

- **Deep Scan catches every lazy-loaded image**: long pages and infinite feeds only load images as you scroll — hit the new "Deep scan" toolbar button and Image Harvest auto-scrolls the page for you, triggering every lazy load until the real bottom, then hands you the complete harvest. Free: 3 deep scans per day. Pro: unlimited.

### 🌍 i18n

- Deep Scan UI (toolbar button, progress overlay, result toasts, quota wall) translated into all 15 supported languages.

### 🧪 Test Coverage Expansion

- New unit tests pin the scroll controller's stop conditions (bottom / stalled / step / duration / image-count caps, abort) and the panel↔background↔content message chain; new e2e tests drive a real lazy-loading page end-to-end, including the free-quota wall and mid-scan cancel.

### 🐛 Fixed

- Removed a ~65px dead scroll zone at the bottom of the image list — the hidden card dropdowns still occupied layout below the last card, inflating the scrollable area (present since v1.1.1).
- Data-URI image cards no longer show the byte size twice — the URL row's "(265 B)" suffix is gone; the size tag keeps it.

---

## [1.1.8] — 2026-09-21

### 🐛 Fixed

- **The trial countdown no longer goes silent on the last day**: the "N days left in your trial" reminder used to disappear once the trial reached its final day, leaving a silent gap until the post-expiry banner kicked in — the panel now clearly tells you the trial ends today.

### 🌍 i18n

- Added the "trial ends today" message in all 15 supported languages.

### 🧪 Test Coverage Expansion

- New integration tests pin the full license-check → Pro status badge rendering chain for the trial-expiry warning, including the expiry-day edge that previously hid it.

---

## [1.1.7] — 2026-09-15

### 🔄 Changed

- **A fresh "Harvest Green" look for the whole panel**: colors, borders, radii, shadows and interaction states now follow one coherent brand system in both light and dark themes — same layout, same features, just visibly more polished.

- **Stronger contrast where it matters**: primary buttons, checked toggles and secondary text now meet accessibility contrast targets (white-on-green was 2.5:1, now 4.8:1), so labels stay readable on any background.

- **The upgrade dialog now speaks your task**: when a Pro feature blocks your action, the dialog says exactly what you were doing — e.g. "Zip 40 images at once" — and what the free limit is, instead of a generic sales pitch.

- **One reminder per feature, not per attempt**: hitting the same Pro wall again in a session shows a lightweight toast instead of re-opening the full-screen dialog.

- **The pricing page picks up where you left off**: clicking "Upgrade" from the extension carries your task context, and the site greets you with a short note about what you were about to unlock.

- **All emoji icons replaced with crisp SVG icons**, with copy re-tuned across all 15 supported languages.

- **Filter usage is now measured**, so future versions can double down on the filters people actually use.

### 🐛 Fixed

- **Successful link resolution that adds nothing no longer burns a free resolve**: when parsing finishes but every image is already in your results, the free monthly quota stays untouched.

- **The two-column info bar never wraps on narrow panels**: compact mode now kicks in reliably, so stats and buttons keep their row even at the minimum panel width.

- **Small thumbnails no longer misalign in two-column grids**: compact-density cards now size their thumbs correctly.

---

## [1.1.6] — 2026-09-10

### 🔒 Security

- **Reverse-search error pages are injection-proof**: error text could carry content supplied by the page an image was searched from; it is now rendered as plain text only, closing the injection vector in this extension-origin tab.

- **License cache is tamper-evident**: cache freshness no longer trusts a locally editable field — an edited record now fails signature validation and falls back to a server check, closing a local "permanent Pro" loophole.

### 🐛 Fixed

- **Installing an update no longer downgrades a paid subscription to a trial**: the auto-started 7-day trial could overwrite an active monthly/yearly license; paid users are now exempt from the auto-trial.

- **Referral bonuses now actually match**: the invite-page fingerprint relied on a property that doesn't exist in the extension's service worker, so every referral match silently failed since launch — both ends now compute the identical fingerprint.

- **Failed AI tags no longer burn the free monthly quota**: when an AI tagging request fails, the free-tier deduction is rolled back, so the monthly 5 free tags only count real results.

- **The gallery "resolve originals" bar stays live**: the resolve button now correctly disables while running, and the candidate list refreshes even when you switch back to a tab with the same number of links.

- **Cancelled zip downloads no longer leak memory**: the temporary blob behind a page/collection zip is now released even when the download call itself fails.

- **Reverse-search tab tracking no longer gets stuck**: a single failed attempt to open the reverse-search page used to make the panel ignore every future tab switch; failures now disarm cleanly.

- **Multi-tab extraction no longer duplicates images across tabs**: the same URL found in several tabs rendered one card per tab; results are now deduplicated across the whole batch.

- **Highlighting no longer freezes huge pages**: the background-image scan now caps its forced style computation, so image-heavy pages stop stuttering on every highlight.

- **Month boundaries no longer drift from the server**: monthly quota keys use UTC everywhere now, so cached counts agree with the backend exactly when quotas reset.

### 🧹 Housekeeping

- **Faster grid updates on image-heavy pages**: duplicate checks for incoming images now use constant-time lookups instead of re-scanning the whole grid per image.

### 🧪 Test Coverage Expansion

- Fingerprint tests updated to the new referral inputs, with a regression guard that the service-worker-unavailable `screen` fields stay excluded.

---

## [1.1.5] — 2026-09-04

### ✨ Added

- **Trial expiry reminder**: during the final 3 days of the 7-day free trial, an amber banner appears in the extension panel with a one-click upgrade entry — the trial no longer expires by surprise.

---

## [1.1.4] — 2026-09-02

### 🐛 Fixed

- **Batch-download limit analytics**: hitting the free-tier batch download cap now reports a usage event — these encounters were previously a blind spot in analytics, making it impossible to tell how often the limit actually matters.

### 🧹 Housekeeping

- **Telemetry context**: internal usage events now carry richer context, so feature-demand patterns can be analyzed more reliably.

---

## [1.1.3] — 2026-09-02

### 🐛 Fixed

- **Trial-expiry funnel events**: the `trial_expired` event was defined but never wired up — expiring trials silently vanished from analytics. It now fires exactly once when a trial lapses, from both the periodic license check and license validation.

### ✨ Added

- **Grace-period banner analytics**: the upgrade banner shown during the 3-day post-trial grace window now reports when it is shown (throttled to once per day) and when its upgrade button is clicked.

---

## [1.1.2] — 2026-08-27

### ✨ Added

- **Link-resolve quota in Settings → usage quotas**: the settings page now lists the free-tier monthly quota (3/month) alongside AI tags and color copy, with a live remaining counter that grays out when exhausted.

- **"Resolve originals" toasts show remaining quota**: each successful run tells free users how many link resolves are left this month; the final one says plainly that Pro removes the cap — a soft upsell that never interrupts the flow.

### 🌍 i18n

- New quota-row and toast strings translated across all 15 supported languages.

---

## [1.1.1] — 2026-08-26

### 🐛 Fixed

- **Right-click "Extract image" / "Extract linked image" now open the side panel**: with the panel closed, both context-menu items looked completely dead. The panel-opening call must run while the click's user gesture is still active, but the handler awaited another Chrome API first — the gesture expired, the open call threw, and the error was swallowed. Images actually landed in a silent queue, so they only appeared the next time you opened the panel manually. The open call now fires first (same fix applied to the welcome page's "Try it now" button and the settings' display-mode switch), restoring the intended behavior: right-click → panel pops open with the image already in it.

- **Resolved / right-click images now group with their tab**: images added by "resolve originals" or the right-click extractor carried no tab identity, so the "group by tab" view split one tab into two groups — the page's scanned images under the tab title, and every injected image under a stray untranslated "Current Tab" group. Injected images now carry the owning tab's title and index, legacy persisted ones pick it up on restore, and the last-resort fallback group name is localized ("Unknown tab") instead of hardcoded English.

- **The "found N gallery links" bar no longer disappears after switching tabs**: the candidate list was cleared on every tab load but never cached, so switching to another tab and back left the banner gone until a rescan. Gallery-link candidates are now saved and restored with the tab's image cache, so the bar (and its per-link status dots) survives the round trip.

- **Ticking an off-page image no longer toasts "this image came from a link…"**: selecting a resolved / right-clicked image fired an informational toast every time, because those images have nothing on the page to highlight. Selection is now silent — the card's "from link" badge already explains where the image came from. The duplicate right-click toast was also shortened from "Already in the results — not added again" to "Image already exists".

### 🔄 Changed

- **Gallery-links bar: smoother expand/collapse**: the candidate list now glides open/closed (height + opacity animation) instead of popping in and out, the expander got a rotating chevron matching the group headers, and the "Found N gallery links" title is now visually stronger (hover highlights it instead of underlining).

- **"Resolve originals" now works behind logins**: the deep resolve fetched detail pages without the browser's session cookie (the extension's service worker is a cross-site origin, so the default fetch mode never sent one) — on intranet or login-walled sites every fetch landed on an auth redirect and the whole batch failed. Page fetches now carry the session cookie for links on the site you're browsing (see the Security note below for the scoping), and pages that render client-side get a fourth extraction rung (schema.org JSON-LD `image`) after og:image / twitter:image / image_src.

- **Per-link resolve feedback in the gallery-links bar**: "Resolve failed" was one aggregate toast with no hint of which link failed or why. Each candidate link now shows a status dot after resolving — green (extracted), red (failed, hover shows the reason: unreachable / needs login / no image declared / network timeout) — and the list itself was restyled: links render full-width with a real ellipsis at the edge (the old fixed 72-character cut left the right half of the bar empty), entries are real clickable links, and URLs use a monospace font.

- **Icon-heavy pages no longer look broken in the results list**: pages full of 16×16 base64 SVG glyphs (intrachrome toolbars, sprite sheets) rendered as mostly-empty thumbnail strips that read as broken cards. Small images (≤64px) now get a compact thumbnail, and data-URI images show `data:image/svg+xml;… (size)` in the URL row instead of a wall of base64 (the full value is still on hover / in copy).

### 🔒 Security

- **"Resolve originals" no longer attaches your login cookie to arbitrary links**: the candidate links come from page content, so blanket `credentials: 'include'` would let a hostile page fire credentialed requests at any site you're signed into (CSRF-style, including cookie-guarded intranet GET endpoints). The session cookie is now only attached to links on the same site as the page you're browsing — same-site estates on one domain root (e.g. `*.company.com` intranets, the case this feature was built for) keep working unchanged; everything else resolves anonymously. A whitespace-only image declaration is also rejected instead of injecting the page itself as a bogus "original".

### 🌍 i18n

- 7 new translation keys across all 15 languages for the per-link resolve status tooltips.

---

## [1.1.0] — 2026-08-25

### ✨ Added

- **Link penetration — get the image the link actually points to**: pages full of "thumbnail → full-size" links (the classic Reddit / gallery pattern) no longer stop at the thumbnail. Three layers:
  - **Direct image links are extracted automatically** (free): `<a href="…jpg">` targets become their own image cards, badged "Linked original", alongside the thumbnail itself — part of every scan, no toggle needed. A visible thumbnail makes its original visible too, so originals survive the default "Visible only" filter.
  - **Right-click any image or image link** to send it straight to the panel (free): new context-menu items "Extract image" / "Extract linked image" inject the item directly — no full-page scan. If the panel is closed, the item waits and appears on next open.
  - **Deep resolve for gallery pages** (Pro): when a scan finds thumbnails linking to detail pages, a "Found N gallery links · Resolve originals" bar offers to fetch every detail page and pull its `og:image` original in one click. Click the count to expand the full list of candidate links before resolving. Free tier gets 3 resolves per month (server-adjustable); originals arrive badged "From link".

### 🐛 Fixed

- **Resolved/link-image originals no longer disappear under "Visible only"**: the post-scan visibility re-check looked for each image's DOM element — link targets have none (the URL lives in an `href`, not an `img src`), so freshly extracted originals were wrongly flagged hidden. Link-penetrated items now keep the visibility they inherited from their thumbnail.

- **Right-clicked and resolved images survive panel reloads and rescans**: items injected via the context menu (or pulled in by "Resolve originals") lived only in the panel's memory — reloading the panel, or any background rescan, silently dropped what the user explicitly extracted (and, for resolves, what the monthly quota paid for). Injected items are now flagged, persisted per-tab, and re-merged after every scan or cache restore; deleting one from the grid also removes it for good.

- **"Resolve originals" bar reappears when two scans race the same tab**: when a second scan request arrived while the first was still running, the background's per-tab dedup reused the in-flight result but dropped the second caller's gallery-links callback — the resolve bar never showed on the second panel. Gallery links are now delivered to every concurrent caller.

- **Total resolve failure no longer shows a success toast or burns quota**: when every gallery link failed (anti-bot 4xx, timeout, security guard), the panel reported "Added 0 original images" as success and still counted the attempt against the free monthly quota. A total failure now shows the error toast and doesn't consume the quota.

- **Context-menu titles no longer leak raw `__MSG_…__` placeholders**: menu items were registered with the manifest `__MSG_*__` substitution, which Chrome silently fails to perform on some setups — leaving literal `__MSG_contextExtractLinked__` in the right-click menu. Titles are now resolved through `chrome.i18n.getMessage()` at registration time, with an English fallback for missing keys.

- **Right-clicked images are no longer invisible ghosts under active filters**: injected items arrive with unknown metadata (0×0 size, "unknown" format) until their real dimensions load — any active size/format filter silently swallowed them right after the "added" toast, so the count never moved. Explicitly injected items now bypass content filters (the user's explicit request outranks filtering), and re-right-clicking an image that's already in the results says "Already in the results" instead of silence.

- **Link-sourced images explain themselves**: the "Resolved" badge told users nothing about where an image came from — renamed to "From link" (direct-link originals: "Linked original"), both with tooltips spelling out the source. Ticking such a card now shows "This image came from a link and isn't displayed on the page itself" instead of failing to highlight with no explanation. The gallery-links bar shows what it will actually do, and the found count expands to the candidate link list.

### 🧪 Test Coverage

- **70 new tests** (unit suite now 1620): `isDirectImageUrl` URL matrix, the link-image extraction stage (visibility inheritance, dedup, gallery-candidate collection), the background og:image resolver (meta ladder, security guards, timeouts), the linkResolve monthly quota, injected-item persistence/restore lifecycle, concurrent-scan gallery-links fan-out, and i18n-driven context-menu registration incl. the missing-key fallback. Three new e2e specs (link-image grid behavior, gallery-resolve bar incl. link-list expansion and the failure path, context-menu injection live + queue fallback) bring the browser suite to 124.
- **e2e now runs headless**: the suite used to open a visible Chromium window per test (stealing focus on every test start); it now uses the new headless mode (full Chromium kernel, Playwright ≥1.49), which supports MV3 extensions and service workers — CI no longer needs xvfb, and the full run is ~2× faster (7.7m vs 16m). `npm run test:e2e:headed` brings the window back when debugging.

---

## [1.0.18] — 2026-08-25

### 🐛 Fixed

- **Collection export is back**: the "Export as ZIP" button in the Collections modal had silently vanished during a UI-framework migration — clicking Export did nothing. The button (and the batch-download shortcut when rows are selected) is restored.

- **No more false "restricted page" flashes when switching tabs**: the panel briefly cached an empty snapshot of its own tab while booting, which could be mistaken for a restricted-site marker and surface the wrong state when switching back. Empty snapshots are no longer saved.

- **Minor**: the AI-tag filter no longer breaks on cached state that predates the feature; the format-conversion dropdown now closes before the upgrade dialog opens (the menu no longer lingers behind it).

### 🧪 Test Coverage

- **End-to-end suite fully repaired**: all 30 accumulated e2e failures (stale copy expectations, missing visibility flags in test seeds, race conditions, two real product bugs) are fixed — the suite now runs 119/119 green locally and in CI, so regressions actually get caught again.

---

## [1.0.17] — 2026-08-24

### 🐛 Fixed

- **Anonymous telemetry no longer ships wrong versions**: side-panel events (the majority of all usage events — scan triggered, images shown, downloads completed) carried version `0.0.0` because the side panel never re-seeded the extension version into its own telemetry client instance. Version-based analysis (e.g. adoption of a new release) was effectively blind; the side panel now reads the version from the manifest at runtime.

---

## [1.0.16] — 2026-08-24

### 🔄 Changed

- **Telemetry is now silent-by-design**: anonymous usage events are collected by default with no in-product toggle. v1.0.9 had muted new installs "until the Privacy Opt-In Modal is accepted" — but that modal had already been removed from the UI in the v1.0.10 revamp, and the Settings toggle with it, so installs were silently muted forever (analytics UV collapsed ~97%). The data is zero-PII (event counts only — no URLs, no images, no identifiers) and disclosed in the Chrome Web Store listing. On update, installs muted by the old dead-toggle bug are un-muted once.

### 🐛 Fixed

- **Saving settings no longer force-disables telemetry**: since v1.0.6, every "Save & Apply" wrote telemetryOptIn=false (the toggle's HTML had been removed while its wiring survived, and the read fell back to false). The dead wiring is gone, and a one-time migration clears the bogus stored flag on update.

- **Admin dashboard funnel percentages no longer exceed 100%** (e.g. "Used Scan 1000%"): the step-vs-first-install ratio is now clamped to 100% — a later step can legitimately exceed the window's new-install count when returning users (extension updates) join in, which used to render as a four-digit percentage.

---

## [1.0.15] — 2026-08-03

### ✨ Added

- **Guided first-run onboarding (A/B test)**: new installs in the treatment bucket now see a demo gallery on the welcome page and the side panel opens on that same page, with three lightweight coach marks that advance from the user's real actions (scan → select → download) instead of a tour. Control bucket keeps the legacy welcome. Why: only ~2.6% of installs ever completed a first download over the prior 90 days — the welcome page told people to "click the toolbar icon" and closed itself.

### 🧪 Test Coverage

- **6 new tests** (suite now 1537): the onboarding-state gate's arming, stickiness-after-resolution, and persisted-state hydration.

---

## [1.0.14] — 2026-07-31

### 🔒 Security

- **License tamper-protection is now live**: cached Pro licenses are cryptographically signed by the server and verified offline — editing the local license record (plan, expiry, status) invalidates it and forces a fresh server check. Legacy and trial licenses are unaffected.

### ✨ Added

- **Optional uninstall feedback**: removing the extension now opens a short, fully anonymous one-click survey — helping us learn why people leave. No account, no identifiers, answering is optional.

### 🔄 Changed

- **A/B testing groundwork**: the experiment framework now supports multiple concurrent experiments with independent, stable assignments — existing participants keep their variant.

### 🧪 Test Coverage

- **4 new tests** (suite now 1531): multi-experiment bucket isolation and pinned assignment stability for live experiment participants.

---

## [1.0.13] — 2026-07-29

### 🐛 Fixed

- **Excessive background license checks**: installs with an expired trial or license were re-contacting the server on every browser event instead of once a day — wasted network, battery, and backend load. The 24-hour check cadence now applies to every license state; the 3-day trial grace window behaves exactly as before.

### 🔄 Changed

- **Store listing in your language**: the extension's Chrome Web Store title and summary are now localized in all 15 supported languages instead of English-only.
- **Better-timed review prompt**: the "Enjoying Image Harvest?" dialog now appears right after a successful download (when it's least disruptive) instead of interrupting you at panel open.

### 🌍 i18n

- **2 new keys × 15 languages**: localized store-listing name and summary (`extName` / `extDesc`) added to every language catalogue.

### 🧪 Test Coverage

- **9 new tests** (suite now 1527): license-cache regression net (EXPIRED honors the 24h window, trial grace without network) and rating-prompt telemetry + re-check timing.

---

## [1.0.12] — 2026-07-28

### 🐛 Fixed

- **Analytics events silently dropped**: 14 extension events (soft-paywall clicks, auto-trial starts, referral shares, Eagle exports, AI tagging and more) were rejected by the backend's event whitelist and never recorded — they now land correctly, so product decisions are based on complete data.

### 🔄 Changed

- **Smarter upgrade-page attribution**: opening the pricing page from the extension now tells the website which touchpoint sent you (upgrade dialog vs. settings link), so we can learn which prompts are genuinely useful — no extra personal data is collected.
- **Payment funnel accuracy**: the website now records an anonymous "payment confirmed" step when your license key is delivered, replacing an indirect estimate.

### 🧪 Test Coverage

- **51 new extension tests** (suite now 1518): offline license-signature verification (tamper-evidence contract), referral flows, and the remote-config cache.
- **Backend gains its first automated test suite**: 61 Vitest cases covering payment signature verification, license signing, SSRF guards and rate limiting, now enforced by a new GitHub Actions CI on every push.

---

## [1.0.11] — 2026-07-20

### 🔒 Security

- **Tamper-evident Pro licenses**: activation and verification responses can now be cryptographically signed (ECDSA P-256) and verified offline by the extension, so a cached Pro license can no longer be forged by editing local storage.
- **Safer license delivery**: after payment your license key is no longer exposed in the redirect URL — it's delivered through a single-use, short-lived token that the success page exchanges securely.
- **Hardened license endpoints**: activation and device-reset requests are now rate-limited to deter abuse.

### ✨ Added

- **Self-serve device unbind**: hit the device limit on a new computer? You can now release all previously bound devices using just your license key — no need to still have access to the old device.
- **Multilingual checkout**: purchasing in your language now returns you to a success page in that same language.

### 🔄 Changed

- **Versioned backend API**: the extension now talks to the backend over a versioned `/api/v1` endpoint so future backend changes won't break existing installs.
- **More resilient side panel**: the UI is wrapped in an error boundary that recovers gracefully from unexpected errors instead of leaving a blank panel.

### 🐛 Fixed

- **Payment page stuck on "Processing"**: fixed cases where switching language or reloading could leave the success page loading forever; the redeemed key is now cached and language switches preserve your session.
- **Reliable payment callbacks**: corrected the payment redirect signature check so completed purchases consistently reach the success page.

### 🌍 i18n

- Refreshed all 15 language catalogues with strings for the new self-serve unbind and license flows.

### 🧪 Test Coverage

- Added tests for the typed messaging layer and license reset helpers; the extension suite now runs 1467 tests.

---

## [1.0.10] — 2026-07-06

### 🔒 Security

- **XSS injection prevention**: All user-controlled and web-page-provided data (tab titles, URLs, collection items, dedup image URLs, color hex values) are now HTML-escaped before insertion into `innerHTML` templates. New `escapeHtml()` utility function added to `shared/utils.ts`.
- **SSRF hardening**: Extended private IP blocklist to cover `0.0.0.0/8`, `127.0.0.0/8`, `100.64.0.0/10` (CGNAT), `198.18.0.0/15` (benchmarking). Added IPv6 checks for `::` (unspecified), expanded IPv4-mapped format, full `fe80::/10` link-local range, and multicast (`ff00::/8`). Blocks non-standard IP representations (decimal/octal/hex integers) and URLs with embedded credentials (`user@host`).
- **Redirect bypass prevention**: `fetchImageData` and `fetchImageMetaProxy` now re-validate `response.url` after HTTP redirects to prevent DNS rebinding attacks.

### 🐛 Fixed

- **License deactivation slot leak**: `deactivateLicense()` now checks the remote deactivation result and does NOT clear local license data if the server reports failure — prevents permanently leaking activation slots.
- **AI quota race condition (TOCTOU)**: AI tagging now uses optimistic quota deduction — deducts locally before the API request and rolls back on failure (including abort/timeout). Prevents quota overuse from rapid concurrent clicks.
- **AI batch quota check**: `AI_TAG_BATCH` now verifies `remaining >= batchSize` instead of just `remaining > 0`, preventing batches larger than the remaining quota.
- **Live monitor timer leak**: `flushTimer` in `monitor.ts` promoted to module scope and properly cleared in `stopLiveMonitoring()`, preventing stale mutation flushes after monitoring stops.
- **Batch download flicker eliminated**: Progress modal now uses a 300ms show-delay — fast downloads (< 300ms) never display the modal, eliminating the flash-of-progress-bar that caused the image list to visually flicker on every click.
- **Download dropdown flicker**: Dropdown closes instantly via `display:none` (no CSS transition) and uses a module-level lock variable to prevent `mouseenter` from re-opening during async download operations.
- **Rating prompt overlap**: Rating prompt modal now waits until image scanning completes (with a 30s timeout) before checking visibility, preventing overlap with loading skeletons.
- **Tab cache consistency**: Removed hardcoded `MAX_TAB_CACHE = 10` in `tab-lifecycle.ts`; unified to use `state.ts` exported `MAX_TAB_CACHE = 20` with LRU eviction.
- **Filter result false-positive skip**: Improved filter fingerprint comparison to reduce incorrect "no change" short-circuits.

### ⚡ Performance

- **CSS content extraction capped**: `extractCssContentImages` now limits DOM traversal to 5,000 elements (was unlimited) and yields the main thread every 500 elements via `setTimeout(0)`.
- **Visibility check O(n+m)**: `checkImagesVisibility` now builds a single URL→Element index with one DOM traversal pass, then queries it per-URL — down from O(n×m) repeated full-DOM scans.
- **Base64 encoding 10×faster**: `arrayBufferToBase64` rewritten to use 8KB chunk processing instead of per-byte string concatenation.
- **Fetch timeouts added**: `fetchImageMetaProxy` (10s) and `fetchImageData` (30s) now use `AbortController` timeouts, preventing indefinite hangs on slow servers.
- **Progress update throttling**: `updateProgress` now throttles state updates to max once per 150ms, reducing Preact re-render storms from 40+/sec to ~7/sec during batch downloads.

### 🧹 Housekeeping

- **Progress controller refactored**: Consolidated 6 module-level progress variables into a single `progressController` object with `show/hide/update/abort` methods.
- **Download dropdown lock refactored**: Replaced fragile `dataset.dlLocked` DOM attribute with module-level `dlDropdownLocked` variable + `lockDlDropdown()/unlockDlDropdown()` helpers.

---

## [1.0.9] — 2026-06-26

### ✨ Added

- **Batch Image Discovery Pipeline**: Content script now buffers discovered images and sends them in batches (50 images / 100ms), dramatically reducing IPC message storms on image-heavy pages.
- **Background Scan Element Limit**: Background image scanning now caps at 2000 DOM elements with a user notification, preventing browser tab freezes on extremely complex pages.
- **AI Tag Timeout Protection**: Single (15s) and batch (30s) AI tagging requests now have built-in timeout via AbortController, preventing indefinite hangs on network issues.
- **Concurrent ZIP Downloads**: Batch ZIP download switched from sequential to sliding-window concurrent downloads (3 parallel fetches), significantly improving large batch download speed.
- **Tab Cache LRU Eviction**: Per-tab image cache now tracks last access time and evicts the oldest entries when exceeding 20 tabs, preventing unbounded memory growth.
- **Trial License Grace Period**: Trial licenses now include a 3-day grace period after expiration, giving users a smoother transition window before features lock.

### 🔄 Changed

- **Telemetry Default Opt-Out**: Anonymous usage analytics now defaults to disabled (opt-out) for new installs, in compliance with privacy best practices.
- **AI Quota Fallback Unified**: Pro monthly AI quota fallback aligned to 100 across extension and backend, eliminating quota display inconsistencies.
- **Atomic Quota Counting**: Backend AI tag endpoint rewritten to use atomic increment-then-check logic, eliminating race conditions under concurrent requests.

### 🐛 Fixed

- **Tab Switch Flicker Eliminated**: Completely reworked tab-switch rendering to use `queueMicrotask` + CSS fade-in animation. No more white screen flash, "No images" ghost UI, or scroll position jumps when switching between tabs.
- **AI Quota Display Accuracy**: Quota remaining now correctly syncs after each AI tag operation, and the display defensively handles edge cases where remaining exceeds limit.
- **Scroll Position Restoration**: Fixed scrolling container targeting (`.image-grid` not `.image-grid-wrapper`) and properly saves/restores per-tab scroll position.
- **New Tab Close Ghost Rescan**: Extension now tracks tabs it opens (reverse search, "open in new tab") and suppresses false rescan triggers when those tabs close.
- **License ExpiresAt Type Safety**: `expiresAt` field now handles both epoch milliseconds and ISO strings from backend, preventing grace period logic failures.
- **Opened Tab Pending State Leak**: `pendingOpenedTab` flag now properly clears on double-failure paths, preventing permanent tab-switch blocking.

### 🌍 i18n

- **6 new translation keys**: AI tag success with remaining quota, SVG unsupported notice, background scan limit toast — added across all 15 supported locales.

### 🧪 Test Coverage

- **2 test files updated**: `telemetry.test.ts` adapted for default opt-out behavior; `i18n.test.ts` hardened locale fallback testing.

---

## [1.0.8] — 2026-06-11

### 🐛 Fixed

- **Pro upgrade modal opening two tabs**: Clicking "Get Pro →" in the Pro upgrade modal opened two browser tabs instead of one. Caused by a duplicate click handler in both the Preact component and the legacy `license-ui.ts` event binding.
- **Settings variable hint alignment**: The "Variables: {domain}, {index}…" hint text below the filename input now aligns with the input field instead of sitting flush-left.

### 🔄 Changed

- **Filename label**: Chinese locale label changed from "文件名" to "文件名称" for better visual alignment with "子文件夹".

### 🧹 Housekeeping

- **Production build localhost guard**: `npm run zip` now scans the built `dist/` folder for any `localhost` URLs before packaging. If found (e.g. from a leftover `.env.local`), the script aborts with a clear error message, preventing accidental deployment of dev-targeted builds.

---

## [1.0.7] — 2026-06-10

### ✨ Added

- **Collection Batch Operations**: Select all, batch download, and batch delete for saved collections. Includes a selected/total count indicator and confirmation dialog for destructive actions.
- **Collection URL Search**: New search-by-URL input in the collection modal for quickly finding specific saved images.
- **Batch-specific Pro Toast Messages**: Batch favorite, batch AI tag, and batch delete now show feature-specific quota limit messages instead of a generic "batch limit" toast.
- **AI Tag Quota Pre-check**: Single and batch AI tagging now verify remaining free quota _before_ sending API requests, showing the Pro upgrade modal immediately instead of a confusing "tag failed" error.
- **Remote Config: Partial Sync**: New incremental remote config sync via `fetchPartialRemoteConfig()` — only refreshes stale keys instead of fetching the full config every time, reducing bandwidth and latency.

### 🔄 Changed

- **Pro Upgrade Modal Redesign**: Completely overhauled with clearer feature comparison table, reordered feature rows (free-limited features first, Pro-only features last), and better visual hierarchy. "Advanced grouping" moved from Pro-only to limited-free (format grouping free, all modes Pro).
- **Quota Display Overhaul**: `QuotaDisplay` rewritten to support remote-driven feature copy. Rows, labels, and ordering are now fetched from the server and fall back to a hardcoded layout when offline. "Free" column header now uses i18n (`quota_header_free`) instead of hardcoded English.
- **Quota Text Unified**: `quota_unlimited` changed from "不限" to "无限制" across all Chinese locales, aligning with `pro_compare_unlimited` and the official website.
- **Pro Badge Sizing**: `.pro-badge-mini` enlarged from 7px→8px base with better padding and margin. Icon-button badges (`icon-btn-wrapper .pro-badge-mini`) enlarged from 5px→6px with improved positioning.
- **Format Conversion**: Removed PRO badge from the format conversion dropdown label — the feature uses soft quota (free users get limited monthly conversions), not a hard Pro gate.
- **Modal Scroll Reset**: All modals (settings, Pro upgrade, collection, multi-tab, dedup) now reset `scrollTop` synchronously on open, with a `requestAnimationFrame` fallback for hidden-element edge cases.
- **Batch AI Tag Error Handling**: `batchAiTag()` now distinguishes `monthly_limit` / `pro_required` / `quota_exceeded` errors and shows the Pro upgrade modal instead of a generic failure toast.
- **StatusCounts & Init Flow**: Improved startup sequence and status count rendering for better first-paint experience.

### 🐛 Fixed

- **Modal scroll position**: Opening a modal no longer shows stale scroll position from the previous session — all modals scroll to top on open.
- **AI tag failure on quota exhaustion**: Free users with exhausted AI tag quota now correctly see the Pro upgrade modal instead of "AI 标签失败，请重试".
- **Reverse search tab tracking**: Fixed edge cases in tab lifecycle management for reverse image search results.
- **Highlight overlay clicks**: Improved reliability of highlight dismiss on complex page layouts.

### 🌍 i18n

- **88 new English keys**: Added keys for collection batch ops, batch-specific Pro limits, quota display, color copy, and feature comparison.
- **Full catalogue sync**: All 15 language files updated. zh_TW received localized translations for batch limit messages; other languages use English fallback.

### 🧹 Housekeeping

- **Debug logs cleaned**: Removed remaining `console.log` from `background/reverse-search.ts` (Baidu upload debug). Previously flagged `background/license.ts` and `background/index.ts` logs were already cleaned in prior commits.
- **DEV guard confirmed**: `TEST_MATCH_REFERRAL` message handler is properly wrapped in `import.meta.env.DEV` check.

### 🧪 Test Coverage

- **4 test files updated**: Tests synchronized with modal scroll reset changes, collection UI additions, batch ops quota pre-checks, and Pro feature guard updates.

---

## [1.0.6] — 2026-06-05

### ✨ Added

- **Referral & Invite System**: Share your unique invite link with friends. When they install Image Harvest, both you and your friend earn bonus trial days. Includes a new in-panel `ReferralBanner` for free users and a dedicated invite landing page on the website.
- **Remote Feature Configuration**: Feature limits (free quotas, Pro caps) are now fetched from the server and cached locally, allowing real-time adjustments without releasing a new extension version. Three-tier cache: memory → chrome.storage → network with 1-hour TTL.
- **Quota Display Panel**: New `QuotaDisplay` component in settings shows a clear Free vs Pro comparison table, grouped into Core Pro / AI / Batch Ops / Storage categories. Free users see remaining quota; Pro users see used/total.
- **Visibility Filter**: New "Show visible only" toggle filters out images that are off-screen or hidden behind overlays. Uses real-time `IntersectionObserver` + `getComputedStyle` checks in the content script.
- **Color Extraction now free**: Color palette extraction is no longer a Pro-only feature — all users can see dominant colors for every image.
- **Image MIME detection from bytes**: `detectImageMimeFromBytes` inspects file magic bytes (PNG/JPEG/GIF/WebP/BMP/ICO/SVG) for reliable format identification, replacing extension-based guessing.

### 🔄 Changed

- **Pro features → soft quota model**: Instead of hard-blocking free users, Pro features now use a monthly/daily quota system (`feature-quota.ts`). Free users get a limited number of uses per month; Pro users get unlimited access. Affected features: multi-tab extraction, dedup detection, format conversion, live monitor, batch highlight.
- **AI quota from daily to monthly**: Free AI tagging quota changed from per-day to per-month, giving users more flexibility in how they use their allowance.
- **srcset handling**: `extractImgTags` now picks the single highest-resolution URL from `srcset` instead of listing every candidate — significantly reduces duplicate entries.
- **Pricing updated**: Monthly $3.99 / Yearly $29.99 / Lifetime $49.99 (previously $2.99/$19.99/$29.99).
- **ProUpgradeModal redesign**: Rewritten upgrade modal with improved UX — clearer feature comparison, better visual hierarchy, and smoother animations (241 lines of changes).
- **Content script refactor**: `content/main.ts` restructured for better maintainability (+275 lines), with new utility functions extracted to `content/utils.ts`.
- **Init flow optimization**: `sidepanel/init.ts` expanded (+188 lines) with improved startup sequence, remote config sync, and referral matching on first install.
- **Settings improvements**: Enhanced settings panel with new options and better organization (+132 lines).

### 🎨 UI/UX

- **License page restyled**: Completely new license activation/management CSS (+308 lines) with modern card layout.
- **Toolbar refinements**: Updated toolbar styling (+81 lines) with better spacing and icon alignment.
- **Cards & grid polish**: Minor visual improvements to image card rendering and grid layout.

### 🐛 Fixed

- **Highlight overlay positioning**: Improved accuracy of highlight overlays for images in complex layouts (scrollable containers, CSS transforms).
- **Highlight click dismiss**: Overlay click handler rewritten to use document-level capture with `pointer-events: none` on overlays, fixing issues where clicks wouldn't register on overlaid content.

### 🌍 i18n

- **290+ new translation keys per language**: All 15 language files updated with comprehensive translations for referral system, quota display, visibility filter, updated Pro features, and revised upgrade modal content.

### 🧪 Test Coverage

- **11 test files updated**: Tests synchronized with quota model changes, visibility filter, referral system, and pricing updates.

### ⚠️ Known Issues

> ✅ **Both resolved in [1.0.7]** — see that release's 🧹 Housekeeping (debug logs cleaned, `TEST_MATCH_REFERRAL` confirmed `import.meta.env.DEV`-guarded). Kept here for historical accuracy.

- **4 debug `console.log` statements** remain in `background/license.ts:19`, `background/reverse-search.ts:245,252`, `background/index.ts:204` — should be cleaned before final submission.
- **`TEST_MATCH_REFERRAL` message handler** in `background/index.ts` lacks a production environment guard — consider wrapping in `__DEV__` check.

---

## [1.0.5] — 2026-06-02

### ✨ Added

- **AI Image Tagging**: Generate smart tags for images using AI — helps you find and organize images by content. Free users get a daily quota; Pro users enjoy unlimited tagging.
- **Batch AI Tagging**: Tag multiple selected images at once with a single click.
- **AI Tag Filtering**: Filter images by AI-generated tags in the search/filter toolbar.
- **Export to Eagle**: One-click export images (with metadata, tags, and source URL) to Eagle — the popular design asset management app. Supports batch export of selected images. Free users can export up to 5 images; Pro users enjoy unlimited exports.
- **Batch Operations Toolbar**: New batch action buttons appear when images are selected — batch favorite (add to collection), batch AI tag, and batch delete. Streamlines bulk workflows without opening menus.

### 🐛 Fixed

- **Dropdown menus stay open after clicking**: The reverse-image-search and download-format dropdown menus now dismiss immediately after clicking a button or menu item, instead of staying open until the cursor leaves.
- **Image list re-renders after reverse search**: Switching to the reverse-search tab and back no longer causes the image list to re-render (which reset the scroll position to the top).
- **Loading state stuck after reverse search**: Fixed a race condition where scanning the transient reverse-search extension page could leave the image grid permanently stuck in a loading state.
- **Status counts flash on tab switch**: Switching between the extension's built-in pages (welcome, reverse-search) and normal tabs no longer triggers a re-render of the "Found N images (N similar)" counter with a fade-in animation.

---

## [1.0.4] — 2026-05-25

### 🚀 Optimization Sprint — Stability, Performance & Architecture

This release focuses heavily on **tab-switch reliability**, **CORS bypass for file metadata**, **code architecture improvements**, and **Pro modal UX redesign**. It also completes remaining i18n gaps, fixes multiple extraction edge cases, and adds security hardening.

### ✨ Added

- **Background proxy for image file size (CORS bypass)**: New `FETCH_IMAGE_META` message type lets the sidepanel request HEAD metadata through the background service worker when direct CORS HEAD fails. A third-tier fallback computes size from the base64 `dataUrl` payload. Result: file sizes now display correctly for cross-origin images (e.g. CDN-hosted assets) that previously showed blank.
- **Tab lifecycle module**: Extracted all tab management logic from the monolithic `init.ts` (1500+ lines) into a dedicated `sidepanel/tab-lifecycle.ts` module for improved maintainability and reduced bug surface.
- **Live monitor `seenUrls` auto-clear**: `startLiveMonitoring` now clears the dedup set on each invocation and caps growth at `SEEN_URLS_MAX_SIZE`, preventing unbounded memory growth on long-lived SPA pages.
- **Lazy-load listener cleanup via AbortController**: Live monitor now uses an `AbortController` to batch-remove all lazy-image `load` event listeners on `stopLiveMonitoring`, preventing leaks.
- **CSS content image extraction restored**: Re-enabled `extractCssContentImages` (was accidentally disabled) and integrated `::before`/`::after` CSS content URL extraction into the main background-image pass for better coverage.
- **URL validator security hardening**: New `shared/url-validator.ts` module with `isAllowedFetchUrl()` blocks private IPs, localhost, `.local`/`.internal` hostnames — applied to `FETCH_IMAGE_DATA` and `FETCH_IMAGE_META` to prevent SSRF.
- **Extraction re-entry guard**: `extractImages()` now returns early if already running, preventing duplicate concurrent extractions.
- **Pro upgrade modal i18n keys**: Added `pro_feature_*` description keys for all 15 supported languages.
- **Telemetry opt-in default changed to `true`**: Anonymous telemetry is now opt-in by default (was `false`).

### 🎨 UI/UX

- **Pro upgrade modal redesign**: Features displayed as cards with colored gradient icons; sections reordered (activation → trial → features → pricing); improved spacing and Pro-specific feature descriptions.
- **Dark mode CSS variable consolidation**: Migrated 8+ hardcoded color values (`#e53e3e`, `#5a3e00`, etc.) into `css/variables.css` theme tokens for consistent dark-mode contrast.
- **Empty state layout**: Top-aligned with no re-entry animation for a cleaner, less distracting feel.
- **Skeleton card viewport-aware count**: Uses `800px` default height with `ResizeObserver` recalculation so skeleton placeholders fill the full viewport on first panel open.
- **Filter bar responsive**: Toolbar filter area now adapts to narrow panel widths without overflow.
- **Restricted-page hero styling**: Tab-switch to `chrome://` or other restricted pages now shows a proper hero state instead of broken rendering.

### 🐛 Fixed

- **Tab-switch grid flash (multiple root causes)**:
  - Deep-copy cached arrays on tab restore to prevent cross-tab mutation.
  - Verify tab URL before revealing cached images.
  - Preemptive grid hide before async data load.
  - Guard `loadCurrentTab` against stale tab-switch resumption.
  - Prevent flash of stale cards on cached tab switch.
- **Background SW reconnection on idle disconnect**: Side panel now auto-reconnects to the background service worker after Chrome suspends it (idle > 30s), keeping tab-switch and messaging alive.
- **Filter conditions apply to dedup/similar modals**: The duplicate detection modal image list and the similar-image badge count now respect currently active filter settings.
- **Grid visibility after filter change**: Fixed issue where changing filters then rescanning could leave the image grid invisible.
- **Tab-switch to restricted page**: Switching to a `chrome://`, `edge://`, or other restricted-scheme tab no longer causes rendering errors; the fast-path is skipped and a preemptive grid hide prevents stale content.
- **Empty state restore on tab-switch**: Returning to an empty tab now correctly re-displays the empty-state hero instead of a blank panel.
- **Delete button Pro gate removed**: Image deletion is now free for all users as intended (removed incorrect Pro guard that was accidentally left in).
- **Force rescan on panel open**: Opening the side panel now always triggers a fresh scan to ensure images are up-to-date.
- **Skeleton cards fill viewport on first open**: No longer shows an incorrect count based on a hardcoded assumption; uses actual viewport height.
- **`extractCssContentImages` disabled by accident**: Restored the function call and changed the default opt-in flag from `false` to `true`.

### ⚡ Performance

- **Collection (IndexedDB) refactor**: Replaced nested `new Promise(async ...)` anti-patterns with clean `async/await` + a shared `requestToPromise` helper. Reduces code by ~60 lines and eliminates a class of silent swallowed errors.
- **`shared/storage.ts` simplification**: Flattened callback-style storage access into direct `await chrome.storage.local.get/set` calls.
- **`shared/phash.ts` cleanup**: Simplified internal buffer handling.
- **`shared/color-extract.ts` optimization**: Improved color quantization path.
- **Sidepanel bundle size check**: Updated the bundle size threshold in `check-bundle-size.mjs`.

### 🔒 Security

- **SSRF prevention on `FETCH_IMAGE_DATA`**: Added `isAllowedFetchUrl()` validation before the background service worker fetches arbitrary URLs, blocking private networks, loopback, and internal hostnames.
- **Same check on new `FETCH_IMAGE_META`**: HEAD proxy also validates URLs before issuing requests.

### 🌍 i18n

- **Complete locale coverage**: Replaced all remaining hardcoded English strings in sidepanel components (`filter.ts`, `settings.ts`, `ui.ts`, `dedup-ui.ts`, `collection-ui.ts`, `message.ts`, `scan.ts`, `init.ts`) with `t()` calls.
- **New i18n keys**: Added ~100 new message keys across all 15 locale files for filter labels, toast messages, modal content, Pro feature descriptions, and error messages.
- **Locale file formatting**: Reformatted all 15 `messages.json` files for consistency.

### 🔄 Changed

- **`prettier.config.ts` → `prettier.config.mjs`**: Renamed config file to ESM extension for broader tooling compatibility.
- **`versions/` → `releases/`**: Reorganized release archive directory structure (subdirectory per version).
- **`content/main.ts` re-entry guard**: `extractImages` now returns `[]` immediately if already running instead of allowing parallel extractions.
- **State additions**: Added `TIMING` constants object and `SEEN_URLS_MAX_SIZE` to `shared/constants.ts`.
- **`shared/types.ts`**: Added new field to support Pro feature description rendering.

### 🧪 Test Coverage

- **1400 tests** across 53 test files (up from 1388 in v1.0.3).
- Updated `imageCard.test.tsx` to reflect delete-button Pro gate removal.
- Updated `sidepanel-dedup-ui`, `sidepanel-message`, `sidepanel-render`, `sidepanel-filter` test files for new i18n and filter behaviors.
- Added new filter test cases for dedup-modal filtering and similar-count filtering.
- Added trial test cases for network-error and persistence-failure scenarios.

## [1.0.3] — 2026-05-14

### 🌍 Expanded Language Support

- **15 languages now supported**: Added Korean, Portuguese, French, German, Italian, Russian, Dutch, Polish, Arabic, and Thai — bringing the total from 5 to 15. Every string in the UI, error messages, and settings is fully translated.

### 🐛 Fixed

- **Side panel image list not rendering on open**: Fixed a race condition where opening the side panel (especially after switching from popup mode) would show "Found 0 images" even though images were cached. Root cause: store subscriptions registered too late to catch synchronous state mutations during initialization.
- **Settings language switch not updating all labels**: Changing the display language now immediately refreshes the modal title, license plan badge ("Lifetime"), expiry text ("Never expires"), and hotkey button label without needing to close and reopen Settings.
- **Rating prompt modal not centered**: The "Rate Image Harvest" dialog now appears centered in the viewport, consistent with all other modals.
- **Hotkey display not updating after change**: The shortcut key shown in Settings now auto-refreshes when you return from `chrome://extensions/shortcuts`; added `cursor: pointer` on the hotkey row to indicate it's clickable.
- **Image highlights lost after download**: Selection state and page highlights are now preserved after downloading images.
- **Multi-tab extraction clearing selection**: Selection and highlights no longer disappear after completing a multi-tab extraction.
- **Highlight positioning for duplicate URLs**: Fixed incorrect highlight overlay placement when the same image URL appears multiple times on a page.
- **Images behind interaction layers skipped**: Highlight now correctly skips images hidden behind modals/overlays that require user interaction.
- **Popup mode rendering glitches**: Fixed popup-only rendering issues and removed stale dynamic CSS injection.
- **Size filter X button default state**: The clear button in size filter inputs now shows the correct initial state.
- **Tab-switch flicker**: Eliminated a visible flash when switching between tabs with cached image data.

### ⚡ Performance

- **Faster image loading**: Parallelized `ensureImageLoaded` calls, reducing scan-to-render latency by ~30% on image-heavy pages.
- **Faster settings save**: Optimized settings persistence to avoid redundant writes; UI feedback is now instant.

### 🔄 Changed

- **PRO badge alignment in dropdowns**: All PRO badges in download format, group-by, and settings dropdowns are now right-aligned for visual consistency.

### 🧪 Test Coverage

- Added 14 dedicated test cases for the store→component rendering pipeline (`storeHook.test.tsx`, `imageGrid.test.tsx`) to prevent future regressions in the image list main flow.

---

## [1.0.2][1.0.2] - 2026-05-08

### 🌍 Internationalization, Trial & Productivity Update

继 1.0.1 的 Chrome Web Store 上架优化之后，本次发版聚焦三件事：**让全球用户都能用母语使用插件**、**降低 Pro 功能的尝鲜门槛**、**把高频复制场景做成一等公民**。同时附带一次大规模的测试加固（不影响生产代码），整体 All-files Lines 覆盖率推到 80%。

#### ✨ Added — 多语言支持（i18n，5 种语言）

- **新增 5 种语言 UI**：英语 (`en`)、简体中文 (`zh_CN`)、繁体中文 (`zh_TW`)、日语 (`ja`)、西班牙语 (`es`)
- 全部文案走 `chrome.i18n` + `_locales/<lang>/messages.json` 标准方案，覆盖侧边栏、弹窗、设置页、收藏夹、反向搜图页、所有 toast / 模态框 / 按钮 / 表单
- 文案 key 统一改为下划线命名规范（`scan_button` 而非 `scanButton`），便于翻译协作和后续机器翻译流水线
- 语言跟随浏览器 UI 语言自动切换，无需用户手动选择
- 新增 e2e 用例 `e2e/i18n-locale-switch.e2e.ts` 锁定多语言切换契约

#### ✨ Added — 7 天 Pro 试用 + 软付费墙 + A/B + 评分提示（变现优化套件）

- **7 天 Pro 全功能试用**：新装用户自动激活试用，期间所有 Pro 功能（多 Tab 提取、相似图检测、批量高亮、收藏夹、格式转换、命名模板、TinEye/Baidu/Yandex 反搜等）全部解锁
  - 试用状态在 `chrome.storage.local` 持久化，跨设备隔离
  - 试用进度条在侧边栏顶部展示剩余天数
  - 试用到期前 1 天弹出温和提醒，过期后自动降级为免费版
  - 新模块：`shared/trial.ts`（试用状态机）、`tests/trial.test.ts`（单元测试）
- **软付费墙（Soft Paywall）**：Pro 功能点击触发可关闭的升级提示，非强制拦截，保留"先体验再付费"的流畅感
  - 新模块：`shared/paywall-state.ts`（出现频次去抖 + 用户偏好记忆）
- **A/B 实验框架**：内建轻量级 A/B 分桶能力，用于持续优化付费转化文案
- **应用内评分提示**：满足正向使用条件后（多次成功下载且无报错）触发一次性的 Chrome Web Store 评分引导
  - 新模块：`shared/rating-prompt-state.ts`（基于行为信号的触发逻辑 + 7 日冷却）

#### ✨ Added — 批量复制图片链接（高频场景一等公民）

- **批量复制 URL**：选中任意张图片后一键将所有 URL 复制到剪贴板（换行分隔），适配文档/聊天/SEO 调研等高频粘贴场景
- 单图卡片右键菜单也新增"复制链接"项，与批量入口语义一致
- 复制成功 toast 显示具体复制条数（"已复制 12 个链接"），失败时给出明确的剪贴板权限提示
- 新增 e2e 用例 `e2e/copy-url.e2e.ts` + `e2e/batch-copy-url.e2e.ts` 双重锁定

#### 🔁 Changed — 支付系统迁移：PayPal → Creem

- **支付通道从 PayPal 切换到 Creem**：更稳定的全球收款 + 更友好的中国大陆/东南亚地区支持 + 更短的到账周期
- 三档定价不变（Monthly $2.99 / Yearly $19.99 / Lifetime $29.99），既有用户的许可证持续有效，无需重新激活
- 客服邮箱从个人 Gmail 改为品牌邮箱（用于 Creem 商户认证）
- 内部新增促销许可证批量生成脚本（仅维护方使用）

#### ✨ Added — 匿名遥测（Telemetry，默认关闭，需用户主动 opt-in）

- 在设置页新增"匿名使用统计"开关，**默认关闭**，开启后才会上报
- 上报内容仅限聚合事件计数（如 scan/download/dedup 调用次数、错误类型枚举），**不包含**任何图片 URL、页面 URL、个人身份信息
- 配套后台 admin dashboard（独立私有仓库）用于产品决策，公开仓库不含任何后台代码
- 新模块：`shared/telemetry.ts` + `shared/telemetry-events.ts`

#### 🐛 Fixed — UI / UX 细节修复

- **窄边栏响应式布局**：极窄宽度下工具栏不再溢出，按钮按优先级渐进折叠
- **设置页滚动**：设置面板内容超长时正确滚动，不再被底部按钮遮挡
- **Pro 徽章定位**：Pro 标记在所有过滤按钮 active 态下都正确保留，不会因状态切换消失
- **试用倒计时加载态**：试用剩余天数加载期间不再短暂闪烁 "0 天"
- **空状态布局**：扫描无结果页面在窄边栏下不再溢出
- **标签页切换闪烁**：跨标签页切换时图片网格不再短暂白屏
- **"显示模式"开关恒可用**：Side Panel ↔ Popup 切换在任何状态下都可用，不再被首次扫描前的初始化阻塞
- **Telemetry 兜底**：`chrome.storage.local.get` 在某些 Chrome 版本上返回 `undefined` 时的崩溃保护

#### 🧪 Added — Test Coverage Expansion（不改动生产代码）

> 详细的测试覆盖率说明见私有仓库 `image-harvest-backend/docs/release/v1.0.2/test-coverage-details.md`。

本次附带一次大规模的测试加固（三阶段 Stage-1/2/3 + E2E），整体提升如下：

| 指标                 | Before | After      | Delta |
| -------------------- | ------ | ---------- | ----- |
| All files Lines      | ~60%   | **80.00%** | +20pp |
| Branch               | —      | **87.26%** | —     |
| Functions            | —      | **88.54%** | —     |
| Vitest test files    | 35     | **46**     | +11   |
| Vitest test cases    | 847    | **1,258**  | +411  |
| Playwright e2e cases | 3      | **27**     | +24   |

**Stage-1**（0% 文件扫荡）：4 个 sidepanel UI 模块从 0% → 90%+，+131 cases
**Stage-2**（background/content 热点）：5 个文件，+47 cases，background 聚合 77% → 91%
**Stage-3**（冲刺 80% 地板线）：6 个文件，+90 cases，sidepanel 多个模块达到 100%
**E2E**：3 个新 Playwright spec 文件，+24 cases，覆盖 scan/init/actions 的 IPC 边界

#### ✅ Verified

- `npm run typecheck` ✅
- `npm run lint` ✅
- `npx prettier --check` ✅
- `npm test` → **46 files / 1,258 cases** ✅
- `npm run test:coverage` → `All files` Lines **80.00%** ✅
- `npx playwright test` → **27 cases** ✅

## [1.0.1][1.0.1] - 2026-04-29

### 🎨 Polish & Discoverability Update

#### 🔄 Changed — Chrome Web Store Listing

- **Extension name** updated from `Image Harvest` to `Image Harvest - Download Any Image from Any Webpage` for better Chrome Web Store search discoverability and clearer value proposition at a glance
- **Small promo tile** (440×280) — added rounded corners for a softer, more modern visual presentation
- **Marquee promo tile** (1400×560) — added rounded corners to match the small promo tile, ensuring brand consistency across all Chrome Web Store visual assets

#### ✨ Added — Marketing Assets

- **YouTube product demo video** published globally — a complete walkthrough of Image Harvest's core capabilities: [Watch on YouTube](https://www.youtube.com/watch?v=o5KdX--l-yw&t=1s)
  - Covers: smart image extraction, multi-tab batch download, similar image detection, reverse image search, color extraction
  - Available worldwide for both English and international audiences

---

## [1.0.0][1.0.0] - 2026-04-26

### 🎉 Initial Release — Now Live on Chrome Web Store

🛒 [Install from Chrome Web Store](https://chromewebstore.google.com/detail/iecgnjidmogebokcfnejncgnelcepffo) · 🌐 [Website](https://image-harvest.kyriewen.cn)

#### ✨ Added — Smart Image Extraction

- `<img>` tag extraction with `srcset` highest-resolution candidate selection
- CSS `background-image` extraction (inline styles + external stylesheets, via `getComputedStyle`)
- `<picture>` / `<source>` element support
- Same-origin iframe content extraction
- Shadow DOM recursive traversal
- Live monitoring via `MutationObserver` with debounce (Pro)
- URL-based deduplication (keeps the first occurrence, prefers larger size)
- Single-scan limit: 1000 images

#### 🖼️ Added — Image Display & Management

- Grid / List view toggle with 3 density presets (Compact 80px / Standard 120px / Comfortable 180px)
- Color palette extraction — top 5 dominant colors per image (Median Cut algorithm on 100×100 downscaled canvas)
- Perceptual hash (pHash) similar-image detection — 32×32 grayscale → DCT → 64-bit hash, Hamming distance ≤ 5 (Pro)

#### 🎛️ Added — Filtering, Sorting & Grouping

- Size filter: All / Small (<100px) / Medium / Large / XL / Custom range
- Format filter: JPG / PNG / WebP / SVG / GIF / BMP / ICO / AVIF / Other (multi-select)
- Layout filter: Square / Landscape / Portrait / Panorama
- URL keyword search with debounce
- Sorting: by size (asc/desc), format, or natural order
- Smart grouping: None / Domain / Format / Size Range / Tab (Pro for 5-mode set)

#### 📥 Added — Download & Export

- Single-image download (original or converted format)
- Batch ZIP download via JSZip with streaming blob assembly (free: up to 30 images / Pro: unlimited up to 1000)
- Format conversion: PNG ↔ JPG ↔ WebP via Canvas API (Pro)
- Custom naming templates: `{index}` / `{original}` / `{pageTitle}` / `{pageDomain}` / `{width}` / `{height}` / `{format}` / `{date}` / `{timestamp}` / `{year}` / `{month}` / `{day}` (Pro)
- Subfolder naming (default: `{domain}`)
- Download progress modal with progress bar
- Many-files warning (>100 images, configurable)
- Concurrency-controlled fetching (max 3 parallel) with 10s timeout
- Maximum ZIP size: 500MB

#### 🎯 Added — Page Highlight

- Single-image highlight on click (free)
- Batch highlight sync with auto-scroll to viewport (Pro)
- Position update on scroll/resize
- Highlight state synced with panel checkbox selection

#### ⭐ Added — Image Collections (Pro)

- IndexedDB storage (`ImageHarvestDB` / `collections` object store)
- Save image metadata: URL, thumbnail blob, tags, source, dimensions, colors, notes
- Browse, search, filter by tag
- Batch export collection as ZIP

#### 🔎 Added — Reverse Image Search

- Google Images (free)
- TinEye, Baidu, Yandex (Pro)

#### 🖥️ Added — Dual Display Mode

- Side Panel mode (default, always visible)
- Popup mode (620×600px)
- Switchable from settings, persisted across sessions

#### 🌗 Added — Theme & Layout

- System / Light / Dark theme (CSS variables, `prefers-color-scheme` aware)
- 3 layout densities (Compact / Standard / Comfortable)
- Responsive layout for narrow side-panel widths

#### 💎 Added — License System & Pricing

- Three Pro plans: Monthly ($2.99), Yearly ($19.99 / ~44% off), Lifetime ($29.99)
- License activation via remote API (`https://image-harvest.kyriewen.cn/api/license`)
- Local cache in `chrome.storage.local` with 24h periodic re-validation (via `chrome.alarms`)
- 7-day offline grace period
- Per-instance device binding (1 device per license)

#### 📑 Added — Multi-tab Extraction (Pro)

- Cross-tab batch image extraction from current window
- Results merged and grouped by tab

#### 🔒 Added — Privacy & Security

- 100% local processing — zero analytics, zero telemetry, zero remote code
- Background CORS proxy (`FETCH_IMAGE_DATA`) for pHash & color extraction only
- Minimal permission set: `activeTab`, `storage`, `downloads`, `scripting`, `tabs`, `sidePanel`, `webNavigation`, `alarms`

#### 🛠️ Tech Stack

- Chrome Extension Manifest V3
- Vanilla HTML / CSS / JS (no UI framework, intentional zero-dependency runtime)
- JSZip for ZIP packaging
- IndexedDB for collections storage
- Canvas API for pHash, color extraction, format conversion
- Marketing site built with Next.js (separate `website/` subproject, deployed at `image-harvest.kyriewen.cn`)

#### 📦 Project Structure

- Modular split: `background/` (8 modules), `content/` (5 modules), `sidepanel/` (11 modules), `pages/`, `css/` (8 stylesheets), `shared/` (9 modules with `.js` + `.mjs` dual builds)

---

[1.0.2]: https://chromewebstore.google.com/detail/iecgnjidmogebokcfnejncgnelcepffo
[1.0.1]: https://chromewebstore.google.com/detail/iecgnjidmogebokcfnejncgnelcepffo
[1.0.0]: https://chromewebstore.google.com/detail/iecgnjidmogebokcfnejncgnelcepffo
