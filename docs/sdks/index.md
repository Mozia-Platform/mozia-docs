# SDK status

::: warning Read the version column before installing
`@mozia/js` **0.3.0**, `@mozia/react-native` **0.2.0** and `mozia-cli` **0.2.0** are on
npm, at the versions documented here. Flutter, iOS and Android are not published yet. The REST API works today with any HTTP client — see the
[API reference](/api/).
:::

## Availability

| SDK | Source version | On its registry | Installable now |
| --- | --- | --- | --- |
| [JavaScript](/sdks/javascript) | 0.3.0 | **npm: 0.3.0** (`latest`) | ✅ `npm install @mozia/js` |
| [CLI](/sdks/cli) | 0.2.0 | **npm: 0.2.0** (`latest`) | ✅ `npm install -g mozia-cli` |
| [React Native](/sdks/react-native) | 0.2.0 | **npm: 0.2.0** (`latest`) | ✅ `npm install @mozia/react-native` |
| [Flutter](/sdks/flutter) | 0.2.0 | never published to pub.dev | ❌ |
| [iOS](/sdks/ios) | 0.2.0 | no release tag, so SPM cannot resolve a version | ❌ |
| [Android](/sdks/android) | 0.2.0 | nothing published under `io.mozia` | ❌ |

`npm install @mozia/js`, `npm install @mozia/react-native` and `npm install -g mozia-cli`
install the versions this documentation describes. Flutter, iOS and Android cannot be
installed from a registry yet. No SDK is versioned 1.0.

Checked against the registries on 2026-11-27: npm lists `@mozia/js` 0.1.0, 0.2.0 and
0.3.0 (`latest` 0.3.0), `@mozia/react-native` 0.2.0 (`latest`; the registry also lists a
`0.0.0-stage` placeholder created by npm's staged publishing) and `mozia-cli` 0.1.0 and
0.2.0 (`latest` 0.2.0); pub.dev `mozia_flutter` and Maven `io.mozia` return not found; the
iOS repository has no tags.

## Support contract

**No SDK is part of the Mozia Core support contract.** Each SDK gets its own release gate:
a published, installable package whose examples run against a released Core. Until then,
the REST API is the supported interface.

### Push, functions and installations

Mozia Core serves push and device installations **only** to a caller holding a server
key (`X-Mozia-Api-Key`) or a dashboard session, and cloud functions and hooks only to a
dashboard session (no key type, not even the master key, may manage or invoke them) —
never to an app key. Even then, `push/send` answers `501 PUSH_UNAVAILABLE` and creating,
activating or invoking a function answers `503 CLOUD_CODE_DISABLED`
([Supported features](/guide/features)).

A client app must never hold a server key, so the client SDKs (JavaScript, React
Native, Flutter, iOS, Android) do not offer these features. In the 0.3.0 / 0.2.0
candidates their `push` and `functions` methods are kept for source compatibility,
are marked deprecated, and **fail locally without sending a request**, with the SDK's
error type, code `CLIENT_UNSUPPORTED` and no HTTP status. The CLI is a developer tool
that runs with server credentials; it reports Core's `501`/`503` as they are.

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
| iOS | socket client **implemented in the 0.2.0 candidate, not yet released** |
| Android | socket client **implemented in the 0.2.0 candidate, not yet released** |
| CLI | none |

## Verification

"Tests pass" is not the same as "ready". These are separated deliberately.

| SDK | Unit / contract tests | Live against Mozia Core | Device / runtime |
| --- | --- | --- | --- |
| JavaScript (npm 0.3.0) | ✅ 97 tests | ✅ live suites against Core 1.0.0; probes against the 1.1.0 release candidate (SDK 6/6, realtime 10/10) | browser runtime not verified |
| React Native (npm 0.2.0) | ✅ 29 tests | through `@mozia/js` | ✅ Android release build on an emulator against Core 1.0.0 (19/19 in-app steps); **iOS not run** |
| Flutter (0.2.0, not published) | ✅ 50 tests | not yet verified against 1.1 | not verified |
| iOS (0.2.0, not published) | ✅ in CI | pending | simulator and device pending |
| Android (0.2.0, not published) | ✅ in CI | pending | emulator and device pending |
| CLI (npm 0.2.0) | ✅ 213 tests, Node 20/22/24 and Windows | ✅ live suite against Core 1.0.0 | n/a |

Earlier live, simulator and emulator runs were made against a pre-1.0 Core on
PostgreSQL 18.3. They showed transport and decoding at the time, but they are not
evidence for Core 1.0.0 on PostgreSQL 16 and are not counted here.

No SDK is marked stable. Passing unit tests was not treated as sufficient for that.

## Core 1.1.2

Core 1.1.2, the current release, sends two response shapes that not every SDK handles:

- **The write receipt:** a create or update of a record the caller may not read afterwards
  returns `{id, app_id, collection_id, readable: false, created_at, updated_at}` with no
  `data` ([Write responses](/api/records#write-responses)).
- **List-shaped `data`:** `[]` when every field is hidden from the caller, and a list for an
  object whose keys are exactly `"0"` … `"n-1"` ([Response shapes](/api/records#response-shapes)).
  This is not new, but 1.1.2 makes it documented behaviour.

The native SDK releases 1.0.0 (Flutter on pub.dev, iOS tag `1.0.0`, Android on Maven
Central as `io.github.mozia-platform:mozia-android`) were published on 2026-11-28, after the
registry check above; the rest of this page and the per-SDK pages still describe the 0.2.0
candidates and are being updated. Against Core 1.1.2:

| SDK | Status | Fix |
| --- | --- | --- |
| Android 1.0.0 | **Crashes** on a receipt (`NullPointerException` on `record.data`); a non-empty list `data` fails the call and a whole query page | **Must be fixed before the public launch.** A fixed Android release is **pending release**; its version number is announced with the release |
| Flutter 1.0.0 | **Throws** a Dart `TypeError` on any list `data`, failing a whole query page; a receipt decodes as an empty record | **Must be fixed before the public launch.** A fixed Flutter release is **pending release**; its version number is announced with the release |
| `@mozia/js` 0.3.0, `@mozia/react-native` 0.2.0 | pass the receipt and list `data` through, but the types declare `data` as always present | the next `@mozia/js` and `@mozia/react-native` releases, **pending release** (breaking type change) |
| iOS 1.0.0 | decodes the receipt as an empty record; a non-empty list `data` is silently lost | lower priority; the next iOS release, **pending release** |
| CLI 0.2.0 | prints responses as received | none needed |

None of the fixed releases has been published or verified against Core 1.1.2. Until they
are: check `readable === false` before reading fields from a write result, do not give
`data` the top-level keys `"0"` … `"n-1"`, and with the Android SDK avoid writes that can
return a receipt.

## Using Mozia today

Call the REST API directly. Every example in this documentation uses `curl`, and the
[API reference](/api/) lists the endpoints that exist.
