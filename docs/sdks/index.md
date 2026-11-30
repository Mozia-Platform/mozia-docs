# SDK status

::: warning Read the version column before installing
`@mozia/js` **0.3.0**, `@mozia/react-native` **0.2.0** and `mozia-cli` **0.2.0** are on
npm, and the Flutter, iOS and Android SDKs **1.0.0** are on pub.dev, as a Swift package tag
and on Maven Central, at the versions documented here. The REST API works with any HTTP
client — see the [API reference](/api/).
:::

## Availability

| SDK | Source version | On its registry | Installable now |
| --- | --- | --- | --- |
| [JavaScript](/sdks/javascript) | 0.3.0 | **npm: 0.3.0** (`latest`) | ✅ `npm install @mozia/js` |
| [CLI](/sdks/cli) | 0.2.0 | **npm: 0.2.0** (`latest`) | ✅ `npm install -g mozia-cli` |
| [React Native](/sdks/react-native) | 0.2.0 | **npm: 0.2.0** (`latest`) | ✅ `npm install @mozia/react-native` |
| [Flutter](/sdks/flutter) | 1.0.0 | **pub.dev: 1.0.0** | ✅ `flutter pub add mozia_flutter` |
| [iOS](/sdks/ios) | 1.0.0 | **tag `1.0.0`** (Swift Package Manager) | ✅ `.package(url: "https://github.com/Mozia-Platform/mozia-ios.git", from: "1.0.0")` |
| [Android](/sdks/android) | 1.0.0 | **Maven Central: 1.0.0** | ✅ `implementation("io.github.mozia-platform:mozia-android:1.0.0")` |

Each install line above installs the version this documentation describes. The JavaScript,
React Native and CLI packages keep their own 0.x versions; the native SDKs debut at 1.0.0.
Version numbers are independent per component ([Mozia Platform releases](/guide/compatibility#mozia-platform-releases)).

Checked against the registries on 2026-11-27: npm lists `@mozia/js` 0.1.0, 0.2.0 and
0.3.0 (`latest` 0.3.0), `@mozia/react-native` 0.2.0 (`latest`; the registry also lists a
`0.0.0-stage` placeholder created by npm's staged publishing) and `mozia-cli` 0.1.0 and
0.2.0 (`latest` 0.2.0). Checked on YYYY-MM-DD: pub.dev lists `mozia_flutter` 1.0.0, Maven
Central lists `io.github.mozia-platform:mozia-android` 1.0.0, and the iOS repository has the
tag `1.0.0`.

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
Native, Flutter, iOS, Android) do not offer these features. In the current releases their
`push` and `functions` methods are kept for source compatibility,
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
| iOS | own Pusher-protocol socket client; without a transport, subscribe fails with `503 REALTIME_UNAVAILABLE` |
| Android | own Pusher-protocol socket client; without a transport, subscribe fails with `503 REALTIME_UNAVAILABLE` |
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

The Flutter, iOS and Android 1.0.0 runs above used a disposable Core 1.1.0 on PostgreSQL
18.3; the SDKs only see Core's REST and realtime API, and Core 1.1.0 itself was qualified on
PostgreSQL 16. Earlier native runs against a pre-1.0 Core are not counted here.

The Flutter, iOS and Android SDKs 1.0.0 are **stable** releases: their public API follows
semantic versioning, so an incompatible change needs a new major version. They were marked
stable only after qualification against Core 1.1.0 and verified publication; passing unit tests
alone was not treated as sufficient. The JavaScript and React Native SDKs and the CLI are 0.x
and are not marked stable. Stable does not lift feature limits: realtime is **Beta** in Core 1.1
and in every SDK, push and Cloud Code are not available, and device coverage is only what the
table above lists.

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
