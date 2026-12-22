#!/usr/bin/env node
// Negative regression for check-versions.mjs (§23).
//
// Reproduces the exact docs-homepage defect that an earlier guard missed: a "Current status"
// block that advertises Core 1.7.0 as the current release while release-manifest.json says the
// current Core is a later version. The guard MUST fail on it. A matching correct block (using
// the manifest's current Core) MUST pass. Both the version literal and the "(tag vX)" literal
// are exercised, in rendered-HTML form (the shape the deploy-time --only-html guard sees).
//
// Run: node scripts/check-versions.test.mjs   (exit 0 = all assertions held)

import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const GUARD = join(HERE, 'check-versions.mjs');
const MANIFEST = join(HERE, '..', 'docs', '.vitepress', 'release-manifest.json');

const currentCore = JSON.parse(readFileSync(MANIFEST, 'utf8')).core.version; // e.g. 1.7.1
// A deliberately-wrong "current release" version: bump the patch down, so it can never equal
// the manifest regardless of what the real current version is.
const [maj, min, pat] = currentCore.split('.').map(Number);
const STALE = `${maj}.${min}.${Math.max(0, pat - 1)}`; // e.g. 1.7.0 when current is 1.7.1

// Run the guard against a directory of HTML fixtures; return its exit code.
function runGuard(dir) {
  try {
    execFileSync(process.execPath, [GUARD, '--only-html', dir], { stdio: 'pipe' });
    return 0;
  } catch (e) {
    return typeof e.status === 'number' ? e.status : 1;
  }
}

let failures = 0;
function assert(cond, msg) {
  if (cond) { console.log(`  ok: ${msg}`); } else { console.error(`  FAIL: ${msg}`); failures++; }
}

// 1) NEGATIVE: the exact homepage defect — version + "(tag vX)" parenthetical before
//    "the current release". This is what the pre-fix guard failed to catch.
{
  const dir = mkdtempSync(join(tmpdir(), 'cv-neg-'));
  writeFileSync(join(dir, 'index.html'),
    `<p>These pages describe <strong>Mozia Core ${STALE}</strong> (tag <code>v${STALE}</code>), the current release.</p>`);
  const code = runGuard(dir);
  assert(code === 1, `defect "Core ${STALE} (tag v${STALE}), the current release" FAILS validation (exit ${code})`);
  rmSync(dir, { recursive: true, force: true });
}

// 2) NEGATIVE: the "Version for Core X" current-mapping label with a stale version.
{
  const dir = mkdtempSync(join(tmpdir(), 'cv-neg2-'));
  writeFileSync(join(dir, 'versions.html'),
    `<table><thead><tr><th>Version for Core ${STALE}</th></tr></thead></table>`);
  const code = runGuard(dir);
  assert(code === 1, `defect "Version for Core ${STALE}" FAILS validation (exit ${code})`);
  rmSync(dir, { recursive: true, force: true });
}

// 3) POSITIVE control: the same block with the manifest's current Core MUST pass.
{
  const dir = mkdtempSync(join(tmpdir(), 'cv-pos-'));
  writeFileSync(join(dir, 'index.html'),
    `<p>These pages describe <strong>Mozia Core ${currentCore}</strong> (tag <code>v${currentCore}</code>), the current release.</p>`
    + `<table><thead><tr><th>Version for Core ${currentCore}</th></tr></thead></table>`);
  const code = runGuard(dir);
  assert(code === 0, `correct "Core ${currentCore}, the current release" PASSES validation (exit ${code})`);
  rmSync(dir, { recursive: true, force: true });
}

if (failures) {
  console.error(`\ncheck-versions.test: ${failures} assertion(s) failed`);
  process.exit(1);
}
console.log('\ncheck-versions.test: OK — current-release defect is caught, correct claim passes');
