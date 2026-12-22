#!/usr/bin/env node
// Version-consistency check for the Mozia documentation site (§23).
//
// It fails when the site states a CURRENT Core / SDK / CLI version that disagrees with the
// authoritative manifest (docs/.vitepress/release-manifest.json), or when it still carries
// a stale "upcoming" label for a now-released version.
//
// It deliberately checks ONLY text that is a current-version CLAIM — install commands,
// "ships with Core X", "the current release is X", a version column, an SDK page's
// "the version this page describes X". Historical records ("Core 1.1.0 added…",
// "Fixed in Flutter 1.1.0"), minimum/floor refs ("Core 1.0.0 and later", "needs Core 1.1.0+"),
// migration refs ("upgrade from 1.2.0") and toolchain versions (PHP/DB/Node) never match a
// rule, so they are preserved untouched. That is the whole point: no blind global compare.
//
// Usage:
//   node scripts/check-versions.mjs                 # scan docs/ source (markdown)
//   node scripts/check-versions.mjs --html <dir>    # also scan built HTML in <dir>
//   node scripts/check-versions.mjs --only-html <dir>
//
// Exit code 0 = consistent, 1 = at least one divergence (or a scan/IO error).

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const DOCS = join(ROOT, 'docs');
const MANIFEST_PATH = join(DOCS, '.vitepress', 'release-manifest.json');

const m = JSON.parse(readFileSync(MANIFEST_PATH, 'utf8'));
const V = {
  core: m.core.version,
  cli: m.cli.version,
  js: m.sdks.javascript.version,
  reactNative: m.sdks.reactNative.version,
  flutter: m.sdks.flutter.version,
  ios: m.sdks.ios.version,
  android: m.sdks.android.version,
};

// A current-version CLAIM rule: wherever `re` matches, the captured version (group 1) MUST
// equal the manifest value `field`. `label` names the rule in the report. Rules are written
// so that only current claims match — never a historical / minimum / migration line.
const RULES = [
  // --- Install commands (always install the current version) ---
  { label: 'npm install @mozia/js',            field: 'js',          re: /@mozia\/js@\^?(\d+\.\d+\.\d+)/g },
  { label: 'npm install @mozia/react-native',  field: 'reactNative', re: /@mozia\/react-native@\^?(\d+\.\d+\.\d+)/g },
  { label: 'npm install -g mozia-cli',         field: 'cli',         re: /mozia-cli@\^?(\d+\.\d+\.\d+)/g },
  { label: 'pubspec mozia_flutter',            field: 'flutter',     re: /mozia_flutter:\s*\^(\d+\.\d+\.\d+)/g },
  { label: 'Maven Central mozia-android',      field: 'android',     re: /mozia-android:(\d+\.\d+\.\d+)/g },
  { label: 'SwiftPM mozia-ios',                field: 'ios',         re: /mozia-ios\.git",\s*from:\s*"(\d+\.\d+\.\d+)"/g },
  { label: 'git clone --branch of mozia-core', field: 'core',        re: /--branch\s+v(\d+\.\d+\.\d+)/g },
  // --- Current-release labels (wrap: also matched against whitespace-normalized whole-file
  //     text, so a claim split across wrapped lines is still caught) ---
  { label: 'ships with Core (current)',        field: 'core', wrap: true, re: /ships?\s+with\s+(?:the\s+)?(?:upcoming\s+)?Core\s+(\d+\.\d+\.\d+)/g },
  { label: 'the current release is',           field: 'core', wrap: true, re: /current\s+release\s+is\s+\*{0,2}(\d+\.\d+\.\d+)/g },
  { label: 'current released Core is',         field: 'core', wrap: true, re: /current\s+released\s+Core\s+is\s+\*{0,2}(\d+\.\d+\.\d+)/g },
  { label: 'current release target Core',      field: 'core', wrap: true, re: /current\s+release\s+target[,:\s]+\*{0,2}Mozia\s+Core\s+(\d+\.\d+\.\d+)/g },
  // "Core X, the current release" — tolerate an intervening parenthetical such as a tag, e.g.
  //   "Mozia Core 1.7.0 (tag `v1.7.0`), the current release"
  // which an earlier version of this rule (no parenthetical) missed on the docs homepage.
  { label: 'Core X, the current release',      field: 'core', wrap: true, re: /Core\s+\*{0,2}(\d+\.\d+\.\d+)\*{0,2}(?:\s*\([^)]*\))?,?\s+the\s+current\s+release/g },
  // A tag literal named as the current release must match the current Core (tag v<core>).
  { label: 'tag vX, the current release',      field: 'core', wrap: true, re: /tag\s+`?v(\d+\.\d+\.\d+)`?\s*\)?,?\s+the\s+current\s+release/g },
  // Current-release mapping labels: a "Version for Core X" column header or a
  // "published for/at the Core X" line names the CURRENT Core, so X must be the current version.
  { label: 'Version for Core X (current map)', field: 'core', wrap: true, re: /Version\s+for\s+Core\s+\*{0,2}(\d+\.\d+\.\d+)/g },
  { label: 'published for/at Core X (current)',field: 'core', wrap: true, re: /published\s+(?:for\s+|at\s+the\s+)\*{0,2}Core\s+\*{0,2}(\d+\.\d+\.\d+)/g },
];

// Stale "upcoming" labels: a now-released version described as upcoming/unreleased is drift.
const RELEASED = new Set([V.core, V.js, V.reactNative, V.flutter, V.ios, V.android, V.cli]);
const UPCOMING_RE = /upcoming[^.\n]*?Core\s+(\d+\.\d+\.\d+)|Core\s+(\d+\.\d+\.\d+)[^.\n]*?\(unreleased\)/g;

// Bare present-tense minor scope label: "Mozia Core 1.1 supports", "not part of Core 1.2",
// "In Core 1.1 a key…". A bare 1.1/1.2 minor (no patch) used as the CURRENT product scope is
// stale now that the current release is a later minor. Scoped to 1.1/1.2 because 1.0 is always
// historical. A legitimate multi-version list ("Core 1.1, 1.2 and 1.3") or an "and earlier"
// range on the same line is NOT flagged, and a range dash (1.1–1.2 / 1.1-1.2) is not "Core 1.x".
const SCOPE_MINOR_RE = /Core\s+1\.[12](?![.\d])/g;
const SCOPE_LIST_RE = /1\.[0-9]\s*,\s*1\.[0-9]|1\.[0-9]\s+and\s+1\.[0-9]|and\s+earlier/;
const currentMinor = V.core.split('.').slice(0, 2).join('.'); // e.g. "1.3"

function walk(dir, exts, out = []) {
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    const s = statSync(p);
    if (s.isDirectory()) {
      if (['node_modules', 'dist', 'cache', '.temp', 'archive'].includes(entry)) continue;
      walk(p, exts, out);
    } else if (exts.some((e) => entry.endsWith(e))) {
      out.push(p);
    }
  }
  return out;
}

const findings = [];
function scan(files, base) {
  for (const file of files) {
    const rel = relative(base, file);
    const raw = readFileSync(file, 'utf8');
    const lines = raw.split('\n');
    // Whole-file pass for wrap-flagged current-release rules, so a claim broken across wrapped
    // source lines — or across inline HTML tags in rendered output, e.g.
    //   "Mozia Core 1.7.0</strong> (tag <code>v1.7.0</code>), the current release"
    // — is still caught. Inline formatting tags are stripped (block tags like <p>/<td>/<li> are
    // kept, so text from separate elements never joins into a false claim); then whitespace is
    // normalized. Deduped against the per-line findings.
    const seenWrap = new Set();
    const normalized = raw
      .replace(/<\/?(?:strong|em|b|i|code|span|a|sup|sub|mark|small|wbr)\b[^>]*>/gi, '')
      .replace(/\s+/g, ' ');
    for (const rule of RULES) {
      if (!rule.wrap) continue;
      rule.re.lastIndex = 0;
      let wm;
      while ((wm = rule.re.exec(normalized)) !== null) {
        if (wm[1] !== V[rule.field]) seenWrap.add(`${rule.label}|${wm[1]}`);
      }
    }
    lines.forEach((line, i) => {
      for (const rule of RULES) {
        rule.re.lastIndex = 0;
        let mm;
        while ((mm = rule.re.exec(line)) !== null) {
          const got = mm[1];
          const want = V[rule.field];
          if (got !== want) {
            findings.push({ file: rel, line: i + 1, rule: rule.label, got, want, text: line.trim() });
            if (rule.wrap) seenWrap.delete(`${rule.label}|${got}`);
          }
        }
      }
      UPCOMING_RE.lastIndex = 0;
      let um;
      while ((um = UPCOMING_RE.exec(line)) !== null) {
        const ver = um[1] || um[2];
        if (RELEASED.has(ver)) {
          findings.push({ file: rel, line: i + 1, rule: 'stale "upcoming/unreleased" label for a released version', got: ver, want: '(released — drop the upcoming label)', text: line.trim() });
        }
      }
      // Bare present-tense minor scope label (skip legitimate multi-version lists / ranges).
      if (!SCOPE_LIST_RE.test(line)) {
        SCOPE_MINOR_RE.lastIndex = 0;
        let sm;
        while ((sm = SCOPE_MINOR_RE.exec(line)) !== null) {
          const got = sm[0].replace(/Core\s+/, '');
          findings.push({ file: rel, line: i + 1, rule: 'bare present-tense "Core <minor>" scope label (state-scope-label)', got, want: `name a specific version or make it version-neutral (current minor ${currentMinor})`, text: line.trim() });
        }
      }
    });
    // Emit wrap-only findings a per-line pass could not have reported (claim split across lines).
    for (const key of seenWrap) {
      const [label, got] = key.split('|');
      findings.push({ file: rel, line: 0, rule: `${label} (line-wrapped)`, got, want: V.core, text: '(current-release claim split across wrapped lines)' });
    }
  }
}

const args = process.argv.slice(2);
const htmlFlag = args.indexOf('--html');
const onlyHtmlFlag = args.indexOf('--only-html');

if (onlyHtmlFlag === -1) {
  scan(walk(DOCS, ['.md']), DOCS);
}
for (const flag of [htmlFlag, onlyHtmlFlag]) {
  if (flag !== -1) {
    const dir = args[flag + 1];
    if (!dir) { console.error(`error: ${args[flag]} needs a directory`); process.exit(1); }
    scan(walk(dir, ['.html']), dir);
  }
}

// Feature-claim consistency: a released feature (has `introduced`) may never be "planned";
// `introduced` must be <= the current Core; and the features introduced in the current release
// must equal `newInRelease` (so a historical introduction version is never overwritten by the
// latest release number). Mirrors the website guard.
{
  const cmp = (a, b) => {
    const pa = a.split('.').map(Number), pb = b.split('.').map(Number);
    for (let i = 0; i < 3; i++) if ((pa[i] ?? 0) !== (pb[i] ?? 0)) return (pa[i] ?? 0) - (pb[i] ?? 0);
    return 0;
  };
  const RELEASED = new Set(['stable', 'beta', 'available-limited']);
  const feats = m.features ?? {};
  const add = (rule, got, want, text) =>
    findings.push({ file: '.vitepress/release-manifest.json', line: 0, rule, got, want, text });
  const introducedThis = [];
  for (const [key, f] of Object.entries(feats)) {
    if (typeof f !== 'object' || f === null) { add('feature-shape', String(f), 'object', `features.${key} must be an object {status, introduced?}`); continue; }
    if (f.introduced !== undefined) {
      if (!/^\d+\.\d+\.\d+$/.test(f.introduced)) add('feature-introduced', f.introduced, 'semver', `features.${key}.introduced`);
      else {
        if (cmp(f.introduced, V.core) > 0) add('feature-introduced', f.introduced, `<= ${V.core}`, `features.${key}.introduced ahead of current Core`);
        if (cmp(f.introduced, V.core) === 0) introducedThis.push(key);
      }
      if (f.status === 'planned') add('feature-status', 'planned', 'a released status', `features.${key} has introduced ${f.introduced} but is "planned"`);
    }
    if ((f.status === 'planned' || f.status === 'disabled') && f.introduced !== undefined)
      add('feature-status', f.status, 'no introduced', `features.${key} "${f.status}" must not carry an introduced version`);
    if (RELEASED.has(f.status) && f.introduced === undefined)
      add('feature-status', f.status, 'an introduced version', `features.${key} released status needs an introduced version`);
  }
  const newInRelease = [...(m.newInRelease ?? [])].sort();
  const gotNew = introducedThis.sort();
  if (JSON.stringify(gotNew) !== JSON.stringify(newInRelease))
    add('new-in-release', `[${gotNew.join(', ')}]`, `[${newInRelease.join(', ')}]`, 'features introduced in the current Core must equal newInRelease');
}

if (findings.length === 0) {
  console.log('check-versions: OK — all current Core/SDK/CLI version claims match release-manifest.json');
  console.log(`  Core ${V.core} · CLI ${V.cli} · @mozia/js ${V.js} · @mozia/react-native ${V.reactNative} · Flutter ${V.flutter} · iOS ${V.ios} · Android ${V.android}`);
  process.exit(0);
}

console.error(`check-versions: ${findings.length} version divergence(s) from release-manifest.json\n`);
for (const f of findings) {
  console.error(`  ${f.file}:${f.line}  [${f.rule}]  found ${f.got}, expected ${f.want}`);
  console.error(`      ${f.text}`);
}
console.error('\nFix the current-version claim, or (if this is a historical/minimum/migration reference) rephrase it so it is not read as a current claim.');
process.exit(1);
