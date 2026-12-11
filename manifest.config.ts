// Typed MV3 manifest for @crxjs/vite-plugin.
//
// During migration this file contains a *minimal POC manifest* (Stage 0) so we
// can prove the new build pipeline works end-to-end before touching any of the
// legacy code. As each stage migrates a real entry point, we restore the
// corresponding field here:
//
//   Stage 1 (shared)     → no manifest change, only consumer imports
//   Stage 2 (background) → swap `background.service_worker`
//   Stage 3 (sidepanel)  → add `side_panel.default_path`
//   Stage 4 (popup)      → swap `action.default_popup`
//   Stage 5 (content)    → re-enable `content_scripts`
//
// Original manifest.json is preserved untouched on disk for reference and for
// the legacy `./scripts/build/build.sh` flow (see `npm run build:legacy`).

import { defineManifest } from '@crxjs/vite-plugin';
import pkg from './package.json' with { type: 'json' };

// `VITE_TARGET=firefox` builds the popup-only AMO package
// (docs/firefox-store/spike-2026-12-02.md §3.2): Firefox has no
// chrome.sidePanel API, warns on unknown permissions, and AMO signing
// requires a gecko id.
const firefox = process.env.VITE_TARGET === 'firefox';

export default defineManifest({
  manifest_version: 3,
  // Localized via _locales/<locale>/messages.json (extName / extDesc) so the
  // Chrome Web Store shows a translated listing title + summary in all 15
  // supported languages. en is the default_locale fallback.
  name: '__MSG_extName__',
  version: pkg.version,
  description: '__MSG_extDesc__',
  default_locale: 'en',

  permissions: [
    'activeTab',
    'storage',
    'downloads',
    'scripting',
    'tabs',
    ...(firefox ? [] : ['sidePanel']),
    'webNavigation',
    'alarms',
    'contextMenus',
    // modifyHeaders for the Weibo hotlink-referer rule (background/hotlink-referer.ts);
    // the WithHostAccess variant reuses host_permissions instead of a new warning.
    'declarativeNetRequestWithHostAccess',
  ],

  host_permissions: ['<all_urls>'],

  action: {
    default_popup: 'pages/popup.html',
    default_icon: {
      16: 'icons/icon16.png',
      32: 'icons/icon32.png',
      48: 'icons/icon48.png',
      128: 'icons/icon128.png',
    },
  },

  // reverse-search.html is opened programmatically via chrome.tabs.create —
  // declare it as a web-accessible resource so it survives Vite's bundling.
  // (Already covered by the broader 'assets/*' rule below, but listing the
  // page explicitly here makes the dependency obvious.)

  commands: {
    _execute_action: {
      suggested_key: {
        default: 'Ctrl+Shift+S',
        mac: 'Command+Shift+S',
      },
      description: 'Open Image Harvest',
    },
  },

  ...(firefox ? {} : { side_panel: { default_path: 'pages/sidepanel.html' } }),

  // crxjs always rewrites this key to service_worker-only, so the Firefox
  // scripts fallback is injected after bundling in vite.config.ts
  // (firefoxManifestFixupsPlugin).
  background: {
    service_worker: 'background/index.ts',
    type: 'module',
  },

  content_scripts: [
    {
      matches: ['http://*/*', 'https://*/*'],
      js: ['content/main.ts'],
      run_at: 'document_idle',
      all_frames: false,
    },
  ],

  icons: {
    16: 'icons/icon16.png',
    32: 'icons/icon32.png',
    48: 'icons/icon48.png',
    128: 'icons/icon128.png',
  },

  web_accessible_resources: [
    {
      resources: ['assets/*'],
      matches: ['<all_urls>'],
    },
  ],

  // The gecko id is ours to pick; AMO only confirms it is unique at registration.
  ...(firefox
    ? {
        browser_specific_settings: {
          gecko: {
            id: 'image-harvest@kyriewen.cn',
            // 140 is the first desktop release with the built-in data-collection
            // consent UI. Older builds would need their own consent prompt, and
            // ESR 128 is past end of life, so raise the floor instead.
            strict_min_version: '140.0',
            // Telemetry carries technical/interaction metrics only (version,
            // locale, plan, event names — never URLs or page content). AMO
            // forbids making it an install condition, so it is optional and the
            // user can switch it off under about:addons; shared/telemetry.ts
            // reads that grant before sending anything.
            data_collection_permissions: {
              required: ['none'],
              optional: ['technicalAndInteraction'],
            },
          },
        },
      }
    : {}),
});
