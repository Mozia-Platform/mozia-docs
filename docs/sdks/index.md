<script setup>
// The availability table and the version literals in this page come from
// release-manifest.json via the data loader, so they never drift. See .vitepress/versions.ts.
import { withBase } from 'vitepress'
import { data as v } from '../.vitepress/versions.data.ts'
</script>

# SDK status

::: warning Read the version column before installing
The SDKs and CLI published for **Core {{ v.versions.core }}** — `@mozia/js` **{{ v.versions.js }}**,
`@mozia/react-native` **{{ v.versions.reactNative }}**, `mozia-cli` **{{ v.versions.cli }}**, and the
Flutter, iOS and Android SDKs **{{ v.versions.flutter }}** / **{{ v.versions.ios }}** / **{{ v.versions.android }}** —
are **published** on npm, pub.dev, Maven Central and as a Swift package tag. The versions documented
here are those published versions. The REST API works with any HTTP client — see the
[API reference](/api/).
:::

## Availability

<table class="mz-sdk-table">
  <thead>
    <tr><th>SDK</th><th>Version</th><th>On its registry</th><th>Install</th></tr>
  </thead>
  <tbody>
    <tr v-for="s in v.sdkTable" :key="s.name">
      <td><a :href="withBase(s.link)">{{ s.name }}</a></td>
      <td>{{ s.version }}</td>
      <td>{{ s.registry }}</td>
      <td><code>{{ s.install }}</code></td>
    </tr>
  </tbody>
</table>

Each install line above installs the version this documentation describes. The JavaScript,
React Native and CLI packages keep their own 0.x versions; the native SDKs are at
{{ v.versions.flutter }} (Flutter) / {{ v.versions.ios }} (iOS) / {{ v.versions.android }} (Android).
Version numbers are independent per component
([Mozia Platform releases](/guide/compatibility#release-status)).

The native SDKs' **1.1.0** line was the source-compatible update that fixed the record-receipt
`NullPointerException` (Android) and the list-`data` decoding (Flutter, iOS); the current
**1.2.0** line builds on it. Re-resolve dependencies and rebuild to pick up the published version.

The SDK versions above are published on their registries. Earlier
0.x previews (for example `@mozia/js` 0.1.0–0.4.0 and the 0.2.0/0.3.0 React Native and CLI previews)
that reached npm during staged publishing are superseded by the published versions.

## Support contract

**No SDK is part of the Mozia Core support contract.** Each SDK gets its own release gate:
a published, installable package whose examples run against a released Core. Until then,
the REST API is the supported interface.

### Push, functions and installations

Push (Core 1.3.0) splits along the key boundary:

- **Registering this device** is self-service: a client calls `/me/installation` with its
  **app-user session**, and every client SDK ships this as `installations.*`
  (`register`, `updateToken`, `updateMetadata`, `remove`); the native SDKs (Flutter, iOS,
  Android) also ship the optional `MoziaPushTokenManager`. Push is **Beta** and disabled by
  default. See the [Push](/push/) section.
- **Sending a notification and configuring providers** need a **server key**
  (`X-Mozia-Api-Key`) or a dashboard session — never an app key. Until an operator enables
  push per app, `push/send` answers `501 PUSH_UNAVAILABLE`.
- **Cloud functions and hooks** are served only to a dashboard session (no key type, not even
  the master key, may manage or invoke them); creating, activating or invoking one answers
  `503 CLOUD_CODE_DISABLED` ([Supported features](/guide/features)).

A client app must never hold a server key, so the client SDKs do **not** send push or run
functions: their `push` and `functions` methods are kept for source compatibility, are marked
deprecated, and **fail locally without sending a request**, with the SDK's error type, code
`CLIENT_UNSUPPORTED` and no HTTP status. Send from your server (with a server key), the CLI, or
the dashboard; the CLI runs with your credentials and reports Core's `501`/`503` as they are.

### Realtime per SDK

Realtime is **Beta** ([Realtime](/guide/realtime)). Every SDK registers the
subscription with Core, then joins the private channel Core returns over a
Pusher-protocol socket (Reverb). Pass the transport settings explicitly — the Reverb
app key, host, port and TLS flag of your deployment; there is no safe default.

| SDK | Live queries |
| --- | --- |
| JavaScript | socket client (`pusher-js`); without a transport, subscribe fails with `503 REALTIME_UNAVAILABLE` |
| React Native | the JavaScript client; failures surface through `useLiveQueryState().error` |
| Flutter | own Pusher-protocol socket client; see the [Flutter page](/sdks/flutter#known-limitations) for how a missing transport surfaces |
| iOS | own Pusher-protocol socket client; without a transport, subscribe fails with `503 REALTIME_UNAVAILABLE` |
| Android | own Pusher-protocol socket client; without a transport, subscribe fails with `503 REALTIME_UNAVAILABLE` |
| CLI | none |

## Verification

"Tests pass" is not the same as "ready". These are separated deliberately.

Figures below are from the verification of each prior SDK line (the 0.3.0 JavaScript,
0.2.0 React Native, 1.0.0 native and 0.2.0 CLI builds); the version in each row names the
line those figures were taken from, not the current published version. The current published
versions (`@mozia/js` {{ v.versions.js }}, `@mozia/react-native` {{ v.versions.reactNative }},
the native {{ v.versions.flutter }} SDKs, `mozia-cli` {{ v.versions.cli }}) carry the receipt
and list-`data` fixes; **re-verification against Core {{ v.versions.core }} is pending** and is
not claimed here.

| SDK line verified | Unit / contract tests | Live against Mozia Core | Device / runtime |
| --- | --- | --- | --- |
| JavaScript 0.3.0 line | ✅ 97 tests (0.3.0 line) | ✅ live suites against Core 1.0.0; probes against the 1.1.0 release candidate (SDK 6/6, realtime 10/10) | browser runtime not verified |
| React Native 0.2.0 line | ✅ 29 tests (0.2.0 line) | through `@mozia/js` | ✅ Android release build on an emulator against Core 1.0.0 (19/19 in-app steps); **iOS not run** |
| Flutter 1.1.0 line | ✅ 50 tests | not yet verified against 1.1 | not verified |
| iOS 1.1.0 line | ✅ in CI | pending | simulator and device pending |
| Android 1.1.0 line | ✅ in CI | pending | emulator and device pending |
| CLI 0.2.0 line | ✅ 213 tests, Node 20/22/24 and Windows | ✅ live suite against Core 1.0.0 | n/a |

The Flutter, iOS and Android 1.0.0 runs above used a disposable Core 1.1.0 on PostgreSQL
18.3; the SDKs only see Core's REST and realtime API, and Core 1.1.0 itself was qualified on
PostgreSQL 16. Earlier native runs against a pre-1.0 Core are not counted here.

The Flutter, iOS and Android SDKs (the **{{ v.versions.flutter }}** line) are **stable** releases:
their public API follows semantic versioning, so an incompatible change needs a new major version.
They are published on their registries; passing unit tests alone was not treated as sufficient for
a stable mark. The JavaScript and React Native SDKs and the CLI are 0.x and are not marked stable.
Stable does not lift feature limits: realtime is **Beta** in Core 1.1, 1.2 and 1.3 and in every SDK,
push is **Beta** and not production-stable (and the client SDKs do not send it), Cloud Code is not
available, and device coverage is only what the table above lists.

## Response shapes (since Core 1.1.2) {#core-1-1-2}

Core 1.1.2 and every release since — including Core 1.2.0 and the current **1.3.0** — send two
response shapes that not every SDK build handled:

- **The write receipt:** a create or update of a record the caller may not read afterwards
  returns `{id, app_id, collection_id, readable: false, created_at, updated_at}` with no
  `data` ([Write responses](/api/records#write-responses)).
- **List-shaped `data`:** `[]` when every field is hidden from the caller, and a list for an
  object whose keys are exactly `"0"` … `"n-1"` ([Response shapes](/api/records#response-shapes)).
  This is not new, but 1.1.2 makes it documented behaviour.

The earlier native SDK builds (Flutter, iOS and Android 1.0.0) and the 0.3.0 JavaScript /
0.2.0 React Native builds did not all handle these shapes. The current published versions carry
the fixes. Against Core 1.1.2 and later (including 1.2.0 and 1.3.0):

| SDK | Status of the earlier build | Fix (published version) |
| --- | --- | --- |
| Android 1.0.0 | **Crashes** on a receipt (`NullPointerException` on `record.data`); a non-empty list `data` fails the call and a whole query page | Fixed in Android **1.1.0** (a source-compatible update; re-resolve and rebuild) |
| Flutter 1.0.0 | **Throws** a Dart `TypeError` on any list `data`, failing a whole query page; a receipt decodes as an empty record | Fixed in Flutter **1.1.0** |
| `@mozia/js` 0.3.0, `@mozia/react-native` 0.2.0 | pass the receipt and list `data` through, but the types declare `data` as always present | `@mozia/js` **0.4.0** and `@mozia/react-native` **0.3.0** (breaking type change) |
| iOS 1.0.0 | decodes the receipt as an empty record; a non-empty list `data` is silently lost | Fixed in iOS **1.1.0** |
| CLI 0.2.0 | prints responses as received | none needed |

The current published SDK versions have not yet completed live verification against Core
{{ v.versions.core }}. Until that is done: check `readable === false` before reading fields from a write result, do
not give `data` the top-level keys `"0"` … `"n-1"`, and with an Android 1.0.0 build avoid
writes that can return a receipt.

## Using Mozia today

Call the REST API directly. Every example in this documentation uses `curl`, and the
[API reference](/api/) lists the endpoints that exist.
