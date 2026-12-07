# Build instructions for AMO source review

> 用途：这份文件在生成源码包时被复制为包内根目录的 `AMO_BUILD.md`，供 AMO 审核员重建扩展。
> 真值来源是仓库本身，改动构建流程时同步改这里，再重新打包。生成命令见 `amo-submission-2026-12.md` §7。

Image Harvest - Batch Image Downloader, version 1.2.20.

This archive is the source tree of the submitted extension, exported from the
repository tag `v1.2.20`. The packaged `.zip` was produced from this tree with the
commands below; no hand edits were made to the build output. The only file added
to the tag export is this `AMO_BUILD.md`; everything else is byte-identical to the
tag.

## Requirements

- Node.js 24 (built and verified with v24.14.1). Any Node 24.x should work.
- npm 11 (ships with Node 24).
- Linux or macOS. The reviewer's default Ubuntu 24.04 environment works as is; no
  OS-specific or architecture-specific steps are needed.
- No environment variables are required. `VITE_API_BASE` defaults to
  `https://image-harvest.kyriewen.cn` when unset. Do not set it to a local value,
  or the built extension will call the wrong host.

## Build

```bash
npm ci            # installs from the committed package-lock.json
npm run build:firefox   # = VITE_TARGET=firefox vite build  ->  dist-firefox/
npm run zip:firefox     # optional: dist-firefox/  ->  image-harvest-firefox-v1.2.20.zip
```

If `npm ci` reports a peer-dependency conflict, rerun it as
`npm ci --legacy-peer-deps`; that is the flag our CI workflow uses.

`npm run build:firefox` writes to `dist-firefox/` and is the only build needed to
reproduce the submitted package. `npm run build` (the Chrome/Edge build, written
to `dist/`) produces a different manifest and is not the package under review.

## Why the package is minified

The bundle is produced by Vite with esbuild minification, so the shipped `.js`
files are not human-readable. Sourcemaps are enabled and are included in the
package (33 `.map` files), so the submitted bundle maps back to this tree.

## Firefox-specific manifest changes

Two differences between `dist/` and `dist-firefox/` come from
`firefoxManifestFixupsPlugin` in `vite.config.ts`, and only run when
`VITE_TARGET=firefox`:

- `background.scripts` is added: Firefox does not support
  `background.service_worker`, which the Manifest V3 source declares.
- `web_accessible_resources[*].use_dynamic_url` is removed: Chrome-only key.

No other files differ between the two builds.

## Packaging

`scripts/zip-extension.mjs firefox` zips the contents of `dist-firefox/` (no
top-level directory, so the archive root is `manifest.json`) and skips three things
that are not part of the extension: the `.vite/` folder (crxjs's internal build
manifest), `.DS_Store`, and `__MACOSX/`.

One file in the package cannot be reproduced byte for byte: the orphan
sourcemap `assets/crx-manifest.js-<hash>.js.map`. It is emitted by crxjs and its
hash is derived from the relative path back to its virtual source, so the name
changes with the depth of the build directory. It maps `@crx/manifest`, a
chunk that is not included in the package; nothing loads the map. Every other
file in the package is reproducible with the commands above.

## Third-party code

Runtime dependencies are installed unmodified from npm using the committed
`package-lock.json`: `jszip`, `preact`, `virtua`. There is no vendored or patched
library code, and no remote code is loaded at runtime. The extension fetches a
JSON file of quota numbers from our own domain; that file is data only and is
never evaluated.
