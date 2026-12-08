#!/usr/bin/env node
// Bundle size budget enforcement.
//
// Runs after `npm run build` and fails CI if any tracked chunk grows past
// its budget. Designed to be cheap (just stats + gzip) so it runs on every
// PR without slowing the pipeline down.
//
// Why a hard budget? init.js is the sidepanel's first-paint critical path
// — every kB of growth is felt by users. Setting an explicit ceiling
// forces the next person who adds code to either:
//   1. Bring the chunk back under budget (lazy-load, tree-shake), or
//   2. Justify the regression and bump the budget intentionally in this
//      file (visible in the PR diff).
//
// To intentionally raise a budget: edit BUDGETS below + cite the reason
// in the commit message.
//
// Usage:
//   node scripts/check-bundle-size.mjs           # check
//   node scripts/check-bundle-size.mjs --json    # machine-readable output
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const distAssets = join(repoRoot, 'dist', 'assets');

// Each entry: a glob-ish prefix (matched against filename, ignoring the
// vite content hash) → max gzipped bytes. The hash suffix (e.g.
// "init-CUe-Itrw.js") is stripped before matching.
//
// Budgets are the LAST KNOWN GOOD value rounded up to the nearest kB plus
// a fixed working buffer (~2-4 kB: one sprint of known work and one small
// follow-up), not a percentage — at today's ~140 kB a 10% allowance would
// be 14 kB and quietly swallow a whole future feature.
const BUDGETS = {
  // Sidepanel main entry — see `perf(bundle): jszip lazy import` for the
  // 73.35 → 43.96 kB drop. Bumped to 78 kB after v1.0.3 (i18n 15 langs,
  // storeHook useLayoutEffect fix, onLocaleChange enhancements) ~76 kB.
  // Bumped 90 → 95 kB for v1.0.5: sidepanel component/locale/style updates
  // pushed init to ~92 kB gzip; growth accepted intentionally, ~3 kB headroom.
  // Bumped 95 → 115 kB for v1.0.6: referral system, feature-quota soft limits,
  // remote-config, QuotaDisplay, ReferralBanner, visibility filter pushed init
  // to ~106 kB gzip; growth accepted — new user-facing features, ~9 kB headroom.
  // Bumped 115 → 118 kB for the Phase-2a onboarding flow: the multi-experiment
  // A/B registry, the onboarding telemetry events and the onboarding-state
  // gate add ~1.6 kB to init (the coach-mark component itself is lazy-loaded
  // behind that gate, so it stays out of this chunk). Justified by the funnel
  // data driving it: only ~2.6% of installs ever completed a first download.
  // Bumped 118 → 122 kB for v1.1.0 link penetration: GalleryResolveBar (hint
  // copy + expandable candidate-link list), injected-items persistence module,
  // the userInjected filter exemption, and badge tooltips push init to
  // ~119.7 kB gzip. New user-facing feature growth, accepted intentionally.
  // Bumped 122 → 123 kB for v1.1.3+v1.1.4 telemetry: trial-grace banner wiring
  // and the QUOTA_TIGHTEN_V1 experiment (zip-guard blocked reporting + startup
  // bucket seed + globalThis mirror read in getFreeLimits) push init to
  // ~122.05 kB gzip. Conversion-diagnosis instrumentation, accepted —
  // 0.95 kB headroom left.
  // Bumped 123 → 127 kB for v1.1.7 Harvest Green + wall-context funnel: the
  // WALL_COPY context map (12 task-style headlines + free-limit sublines),
  // 17 new pro_wall_* i18n keys across the 5 contract locales, per-feature
  // modal suppression, pricing URL params, and the SVG icon migration push
  // init to ~125.89 kB gzip. User-facing conversion work, accepted —
  // 1.11 kB headroom left.
  // Bumped 127 → 135 kB for v1.2.0 Deep Scan panel integration: the deepScan()
  // flow (START_DEEP_SCAN round-trip, daily-quota gate, scan-progress overlay,
  // cancel handling, wall + settings surfaces) pushes init to ~127.44 kB gzip.
  // User-facing feature work, accepted — 7.56 kB headroom left.
  // Bumped 135 → 136 kB for v1.2.14 two-step rating prompt: the sentiment gate
  // (step-1 markup + two thumb SVG icons) pushes init to ~135.37 kB gzip.
  // Conversion work backed by the 90d funnel (62% "later" on the direct ask),
  // accepted — 0.63 kB headroom left.
  // Bumped 136 → 138 kB for UX sprint #1 (empty-state three-way copy + deep
  // scan shortcut, toast retry action on partial ZIP failure, j/k + Space + /
  // keyboard navigation): pushes init to ~137.74 kB gzip (incl. the review
  // follow-ups: virtualization-edge scroll in focusAdjacentCard, deep-scan
  // reset on same-tab navigation). The ? cheat sheet is lazy-loaded so it
  // stays out of this chunk. Roadmap §7.1 Q1 UX work, accepted — 0.26 kB
  // headroom left.
  // Bumped 138 → 139 kB for the non-blocking rating nudge (first ask on the
  // download trigger renders as a bottom card instead of the modal): the
  // nudge render branch, its close handler and the surface state push init
  // to ~138.03 kB gzip. Roadmap Phase 1 A-line rating work, accepted —
  // 0.97 kB headroom left.
  // Bumped 139 → 140 kB for v1.2.21 inline upgrade walls: UpgradeWallBar
  // (ZIP cap + deep-scan quota branches) and the empty-screen allowance
  // readout push init to ~139.77 kB gzip. Paywall conversion work backed by
  // the ux-review 12-07 funnel data, accepted — 0.23 kB headroom left.
  // Bumped 140 → 144 kB after v1.2.22 (status-bar shortcuts hint, in-card
  // review prompt, retry on every download failure) left init at ~139.97 kB
  // gzip — 0.03 kB of headroom, so the next panel change could not land
  // without tripping the gate. The buffer covers the remaining 1.2.22 item
  // (#10 first-day result card) plus one small follow-up.
  'init.js': { gzipKb: 144, label: 'sidepanel main' },
  // Background service worker entry. Currently ~10.3 kB gzip.
  'index.ts.js': { gzipKb: 12, label: 'background SW' },
  // Content script entry. Currently ~11.5 kB gzip.
  'main.ts.js': { gzipKb: 14, label: 'content script' },
};

const wantJson = process.argv.includes('--json');

function stripHash(filename) {
  // Vite produces "init-CUe-Itrw.js" — strip "-<hash>" before ".js".
  return filename.replace(/-[A-Za-z0-9_-]{8}\.js$/, '.js');
}

function findChunk(prefix) {
  const matches = readdirSync(distAssets).filter(
    (f) => f.endsWith('.js') && stripHash(f) === prefix
  );
  if (matches.length === 0) return null;
  if (matches.length > 1) {
    throw new Error(
      `Ambiguous chunk match for "${prefix}": ${matches.join(', ')}. ` +
        'Either disambiguate the budget key or rebuild with a clean dist/.'
    );
  }
  return matches[0];
}

const results = [];
let anyFailed = false;

for (const [prefix, budget] of Object.entries(BUDGETS)) {
  const chunk = findChunk(prefix);
  if (!chunk) {
    results.push({
      prefix,
      label: budget.label,
      status: 'missing',
      message: `No chunk matching ${prefix} found in dist/assets/`,
    });
    anyFailed = true;
    continue;
  }
  const fullPath = join(distAssets, chunk);
  const raw = readFileSync(fullPath);
  const rawKb = raw.length / 1024;
  const gzipBytes = gzipSync(raw).length;
  const gzipKb = gzipBytes / 1024;
  const overBudget = gzipKb > budget.gzipKb;
  if (overBudget) anyFailed = true;
  results.push({
    prefix,
    file: chunk,
    label: budget.label,
    rawKb: Number(rawKb.toFixed(2)),
    gzipKb: Number(gzipKb.toFixed(2)),
    budgetKb: budget.gzipKb,
    headroomKb: Number((budget.gzipKb - gzipKb).toFixed(2)),
    status: overBudget ? 'fail' : 'ok',
  });
}

if (wantJson) {
  console.log(JSON.stringify({ ok: !anyFailed, results }, null, 2));
} else {
  console.log('\nBundle size budget check\n');
  for (const r of results) {
    if (r.status === 'missing') {
      console.log(`  ✗ ${r.prefix.padEnd(16)}  ${r.message}`);
      continue;
    }
    const icon = r.status === 'ok' ? '✓' : '✗';
    const sizeStr = `${r.gzipKb.toFixed(2)} kB gzip / ${r.budgetKb} kB budget`;
    const headroomStr =
      r.headroomKb >= 0
        ? `(${r.headroomKb.toFixed(2)} kB headroom)`
        : `(OVER by ${(-r.headroomKb).toFixed(2)} kB)`;
    console.log(
      `  ${icon} ${r.label.padEnd(18)} ${r.file.padEnd(34)} ${sizeStr.padEnd(38)} ${headroomStr}`
    );
  }
  console.log('');
}

if (anyFailed) {
  console.error(
    'One or more chunks exceeded their gzip budget. Either bring the ' +
      'chunk back under budget (lazy-load, tree-shake) or bump the budget ' +
      'in scripts/check-bundle-size.mjs with a justification in the commit.'
  );
  process.exit(1);
}

// Surface absolute paths for the artifact reviewer's convenience.
void statSync; // touch import so lint doesn't flag it as unused on the happy path.
