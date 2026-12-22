// VitePress build-time data loader. Pages import the current versions from here so the
// literals come from release-manifest.json, never from hand-typed text:
//
//   <script setup>
//   import { data as v } from '../.vitepress/versions.data.ts'
//   </script>
//
//   Current Flutter: {{ v.versions.flutter }}
//
// See versions.ts for the source and for what this governs (current-release literals only).
import { versions, sdkTable, features, compatibility } from './versions';

export declare const data: {
  versions: typeof versions;
  sdkTable: typeof sdkTable;
  features: typeof features;
  compatibility: typeof compatibility;
};

export default {
  // No watched files: the manifest is read at build start; a changed manifest is picked up
  // on the next build (and caught by scripts/check-versions.mjs regardless).
  load() {
    return { versions, sdkTable, features, compatibility };
  },
};
