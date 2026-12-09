// Single source of truth for the CURRENT published versions, read from
// release-manifest.json (the authoritative manifest the launch program maintains).
// Both the VitePress config and the data loader (versions.data.ts) import this, and
// scripts/check-versions.mjs validates the site against the same JSON. Change a current
// version in release-manifest.json only — never hard-code it on a page.
//
// This governs CURRENT-release literals only. Historical, minimum ("and later"),
// migration ("upgrade from") and toolchain (PHP/DB/Node) versions are page concerns and
// are deliberately not exported here.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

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

export { manifest };
