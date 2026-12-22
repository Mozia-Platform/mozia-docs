// Single source of truth for the CURRENT published versions, read from
// release-manifest.json (the authoritative manifest the launch program maintains).
// Both the VitePress config and the data loader (versions.data.ts) import this, and
// scripts/check-versions.mjs validates the site against the same JSON. Change a current
// version in release-manifest.json only — never hard-code it on a page.
//
// `versions`/`sdkTable` govern CURRENT-release literals (validated by check-versions.mjs).
// `features` and `compatibility` expose immutable introduction history, maturity/BETA status
// and the supported-engine baseline — also from the manifest, so pages render them from the
// single source of truth instead of hand-typed prose. Minimum ("and later"), migration
// ("upgrade from X") and ad-hoc toolchain refs in page prose remain page concerns.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

type Feature = { label: string; status: string; introduced?: string; note?: string };
type Manifest = {
  asOf: string;
  core: { version: string; sha: string; repo: string; tag: string };
  cli: { name: string; version: string; registry: string };
  sdks: Record<string, { name: string; version: string; registry: string }>;
  compatibility: {
    databases: string[];
    php: string[];
    matrixCells: number;
    upgradeFrom: string;
    rollback: string;
  };
  features: Record<string, Feature>;
};

const manifest: Manifest = JSON.parse(
  readFileSync(fileURLToPath(new URL('./release-manifest.json', import.meta.url)), 'utf8'),
);

export const versions = {
  asOf: manifest.asOf,
  core: manifest.core.version,
  coreTag: manifest.core.tag,
  cli: manifest.cli.version,
  js: manifest.sdks.javascript.version,
  reactNative: manifest.sdks.reactNative.version,
  flutter: manifest.sdks.flutter.version,
  ios: manifest.sdks.ios.version,
  android: manifest.sdks.android.version,
} as const;

/** Rows for the "SDK status / availability" table, driven from the manifest. */
export const sdkTable = [
  { name: 'JavaScript', link: '/sdks/javascript', version: versions.js, registry: 'npm', install: `npm install @mozia/js@^${versions.js}` },
  { name: 'CLI', link: '/sdks/cli', version: versions.cli, registry: 'npm', install: `npm install -g mozia-cli@${versions.cli}` },
  { name: 'React Native', link: '/sdks/react-native', version: versions.reactNative, registry: 'npm', install: `npm install @mozia/react-native@^${versions.reactNative}` },
  { name: 'Flutter', link: '/sdks/flutter', version: versions.flutter, registry: 'pub.dev', install: `flutter pub add mozia_flutter` },
  { name: 'iOS', link: '/sdks/ios', version: versions.ios, registry: 'SwiftPM tag', install: `.package(url: "https://github.com/Mozia-Platform/mozia-ios.git", from: "${versions.ios}")` },
  { name: 'Android', link: '/sdks/android', version: versions.android, registry: 'Maven Central', install: `implementation("io.github.mozia-platform:mozia-android:${versions.android}")` },
] as const;

/** Human-readable label for a feature maturity status. */
const STATUS_LABEL: Record<string, string> = {
  stable: 'Stable',
  beta: 'BETA',
  'available-limited': 'Available (limited)',
  disabled: 'Disabled',
  planned: 'Planned',
};

/**
 * Feature list, driven from the manifest. `introduced` is immutable history (the version a
 * feature first shipped), never the current release. Ordered by introduction, then the
 * non-release entries (disabled / planned) last. Used by the "Current status" sections so the
 * feature-introduction history and BETA status come from the single source of truth too.
 */
export const features = Object.entries(manifest.features)
  .map(([key, f]) => ({ key, label: f.label, status: f.status, statusLabel: STATUS_LABEL[f.status] ?? f.status, introduced: f.introduced, note: f.note }))
  .sort((a, b) => {
    const rank = (x: { introduced?: string }) => (x.introduced ? 0 : 1);
    if (rank(a) !== rank(b)) return rank(a) - rank(b);
    if (a.introduced && b.introduced) {
      const pa = a.introduced.split('.').map(Number), pb = b.introduced.split('.').map(Number);
      for (let i = 0; i < 3; i++) if ((pa[i] ?? 0) !== (pb[i] ?? 0)) return (pa[i] ?? 0) - (pb[i] ?? 0);
    }
    return 0;
  });

/** Supported engines and toolchain, from the manifest (compatibility baseline, not a current-release literal). */
export const compatibility = {
  databases: manifest.compatibility.databases,
  php: manifest.compatibility.php,
  upgradeFrom: manifest.compatibility.upgradeFrom,
} as const;

export { manifest };
