#!/usr/bin/env node
// Pack the production `dist/` folder into image-harvest-vX.Y.Z.zip.
//
// Used by `npm run zip` and (indirectly) by .github/workflows/release.yml's
// "Package extension zip" step. Kept as a standalone .mjs file (rather than
// inlined into package.json scripts) so the shell quoting stays sane on
// Windows + zsh + bash alike.
//
// Important: the Chrome Web Store rejects archives whose top-level entry
// is a directory. We therefore zip the *contents* of dist/ from inside it,
// not the dist/ directory itself.
//
// `node scripts/zip-extension.mjs firefox` packs dist-firefox/ (built by
// `npm run build:firefox`) into the popup-only AMO package instead.
import { execSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const target = process.argv[2] ?? 'chrome';
if (target !== 'chrome' && target !== 'firefox') {
  console.error(`Unknown target "${target}" — expected "chrome" or "firefox".`);
  process.exit(1);
}
const distDirName = target === 'firefox' ? 'dist-firefox' : 'dist';
const distDir = resolve(repoRoot, distDirName);

if (!existsSync(distDir)) {
  console.error(
    `${distDirName}/ not found — run \`npm run build${target === 'firefox' ? ':firefox' : ''}\` first.`
  );
  process.exit(1);
}

// ── Safety check: reject builds that accidentally baked in localhost ──
// This catches the case where a developer runs `npm run zip` with
// VITE_API_BASE=http://localhost:3000 in .env.local — the resulting
// extension would send users to localhost instead of the production site.
import { readdirSync } from 'node:fs';

// Eagle's desktop app exposes its local API at a fixed localhost port
// (http://localhost:41595) — that's part of the Eagle protocol, not a
// leaked dev URL, so it is the single whitelisted exception to this scan.
const EAGLE_LOCAL_API = 'http://localhost:41595';

function scanForLocalhost(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = resolve(dir, entry.name);
    if (entry.isDirectory()) {
      scanForLocalhost(fullPath);
    } else if (/\.(js|html)$/.test(entry.name)) {
      const content = readFileSync(fullPath, 'utf8');
      // Collect ALL matches (not just the first) so an Eagle URL earlier in
      // the bundle can't mask a genuinely leaked localhost URL after it.
      const matches = content.match(/https?:\/\/localhost[:\d]*/g) ?? [];
      const offender = matches.find((m) => m !== EAGLE_LOCAL_API);
      if (offender) {
        console.error(
          `\n✖ BLOCKED: production build contains "${offender}" in ${entry.name}\n` +
            '  This usually means .env.local has VITE_API_BASE=http://localhost:3000.\n' +
            '  (http://localhost:41595 — the Eagle desktop app API — is whitelisted.)\n' +
            '  Remove or comment it out, rebuild, then re-run this script.\n'
        );
        process.exit(1);
      }
    }
  }
}

scanForLocalhost(distDir);

const pkg = JSON.parse(readFileSync(resolve(repoRoot, 'package.json'), 'utf8'));
const zipName =
  target === 'firefox'
    ? `image-harvest-firefox-v${pkg.version}.zip`
    : `image-harvest-v${pkg.version}.zip`;
const zipPath = resolve(repoRoot, zipName);

// Replace any stale archive with the same name to avoid `zip` appending
// new entries to a previous build.
if (existsSync(zipPath)) {
  rmSync(zipPath);
}

// Exclude dist/.vite/ (crxjs's internal build manifest): nothing reads it,
// and Microsoft Edge's package validator rejects archives containing a
// second manifest.json ("More than one manifest.json file is present in
// the package"). Chrome tolerated it; Edge does not.
//
// .DS_Store is excluded because crxjs copies `_locales/` verbatim, so any
// Finder metadata sitting in that folder ends up in the archive — store
// reviewers see it as an unexplained binary blob.
execSync(`zip -r ${JSON.stringify(zipPath)} . -x ".vite/*" "*.DS_Store" "__MACOSX/*"`, {
  cwd: distDir,
  stdio: 'inherit',
});

console.log(`\n✔ Created ${zipName}`);
