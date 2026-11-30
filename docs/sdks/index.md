# SDK status

::: warning Read the version column before installing
The SDKs that ship with the upcoming Core 1.2.0 — `@mozia/js` **0.4.0**,
`@mozia/react-native` **0.3.0**, `mozia-cli` **0.2.0**, and the Flutter, iOS and Android SDKs
**1.1.0** — are **publishing at launch**: they are not yet on npm, pub.dev, Maven Central or
as a Swift package tag. The versions documented here are those launch versions. The REST API
works with any HTTP client — see the [API reference](/api/).
:::

## Availability

| SDK | Launch version | On its registry | Installable |
| --- | --- | --- | --- |
| [JavaScript](/sdks/javascript) | 0.4.0 | publishing at launch (not yet on npm) | at launch: `npm install @mozia/js@^0.4.0` |
| [CLI](/sdks/cli) | 0.2.0 | publishing at launch (not yet on npm) | at launch: `npm install -g mozia-cli@0.2.0` |
| [React Native](/sdks/react-native) | 0.3.0 | publishing at launch (not yet on npm) | at launch: `npm install @mozia/react-native@^0.3.0` |
| [Flutter](/sdks/flutter) | 1.1.0 | publishing at launch (not yet on pub.dev) | at launch: `flutter pub add mozia_flutter` |
| [iOS](/sdks/ios) | 1.1.0 | publishing at launch (not yet tagged) | at launch: `.package(url: "https://github.com/Mozia-Platform/mozia-ios.git", from: "1.1.0")` |
| [Android](/sdks/android) | 1.1.0 | publishing at launch (not yet on Maven Central) | at launch: `implementation("io.github.mozia-platform:mozia-android:1.1.0")` |

Each install line above installs the launch version this documentation describes, once it is
published. The JavaScript, React Native and CLI packages keep their own 0.x versions; the
native SDKs are at 1.1.0. Version numbers are independent per component
([Mozia Platform releases](/guide/compatibility#mozia-platform-releases)).

The Android SDK's 1.0.0 → 1.1.0 is a minor bump that fixes the record-receipt
`NullPointerException`; review binary compatibility before release.

None of the launch SDK versions above is on its registry yet; they publish at launch. Earlier
0.x previews (for example `@mozia/js` 0.1.0–0.3.0 and the 0.2.0 React Native and CLI previews)
that reached npm during staged publishing are superseded by the launch versions.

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

Figures below are from the pre-launch verification of each SDK line (the 0.3.0 JavaScript,
0.2.0 React Native, 1.0.0 native and 0.2.0 CLI builds). The launch versions (`@mozia/js`
0.4.0, `@mozia/react-native` 0.3.0, the native 1.1.0 SDKs) carry the receipt and list-`data`
fixes; re-verification against the upcoming Core 1.2.0 is pending.

| SDK | Unit / contract tests | Live against Mozia Core | Device / runtime |
| --- | --- | --- | --- |
| JavaScript (0.4.0 at launch) | ✅ 97 tests (0.3.0 line) | ✅ live suites against Core 1.0.0; probes against the 1.1.0 release candidate (SDK 6/6, realtime 10/10) | browser runtime not verified |
| React Native (0.3.0 at launch) | ✅ 29 tests (0.2.0 line) | through `@mozia/js` | ✅ Android release build on an emulator against Core 1.0.0 (19/19 in-app steps); **iOS not run** |
| Flutter (1.1.0 at launch) | ✅ 50 tests | not yet verified against 1.1 | not verified |
| iOS (1.1.0 at launch) | ✅ in CI | pending | simulator and device pending |
| Android (1.1.0 at launch) | ✅ in CI | pending | emulator and device pending |
| CLI (0.2.0 at launch) | ✅ 213 tests, Node 20/22/24 and Windows | ✅ live suite against Core 1.0.0 | n/a |

The Flutter, iOS and Android 1.0.0 runs above used a disposable Core 1.1.0 on PostgreSQL
18.3; the SDKs only see Core's REST and realtime API, and Core 1.1.0 itself was qualified on
PostgreSQL 16. Earlier native runs against a pre-1.0 Core are not counted here.

The Flutter, iOS and Android SDKs 1.1.0 are **stable** releases: their public API follows
semantic versioning, so an incompatible change needs a new major version. They are publishing
at launch (not yet on their registries); passing unit tests alone was not treated as
sufficient for a stable mark. The JavaScript and React Native SDKs and the CLI are 0.x
and are not marked stable. Stable does not lift feature limits: realtime is **Beta** in Core 1.1
and 1.2 and in every SDK, push and Cloud Code are not available, and device coverage is only what the
table above lists.

## Core 1.1.2

Core 1.1.2, the last published release (and the upcoming Core 1.2.0), sends two response
shapes that not every SDK handles:

- **The write receipt:** a create or update of a record the caller may not read afterwards
  returns `{id, app_id, collection_id, readable: false, created_at, updated_at}` with no
  `data` ([Write responses](/api/records#write-responses)).
- **List-shaped `data`:** `[]` when every field is hidden from the caller, and a list for an
  object whose keys are exactly `"0"` … `"n-1"` ([Response shapes](/api/records#response-shapes)).
  This is not new, but 1.1.2 makes it documented behaviour.

The pre-launch native SDK builds (Flutter, iOS and Android 1.0.0) and the 0.3.0 JavaScript /
0.2.0 React Native builds did not all handle these shapes. The launch versions carry the
fixes and are publishing at launch (not yet on their registries). Against Core 1.1.2 / 1.2.0:

| SDK | Status of the pre-launch build | Fix (launch version) |
| --- | --- | --- |
| Android 1.0.0 | **Crashes** on a receipt (`NullPointerException` on `record.data`); a non-empty list `data` fails the call and a whole query page | Fixed in Android **1.1.0**, publishing at launch (a minor bump; review binary compatibility before release) |
| Flutter 1.0.0 | **Throws** a Dart `TypeError` on any list `data`, failing a whole query page; a receipt decodes as an empty record | Fixed in Flutter **1.1.0**, publishing at launch |
| `@mozia/js` 0.3.0, `@mozia/react-native` 0.2.0 | pass the receipt and list `data` through, but the types declare `data` as always present | `@mozia/js` **0.4.0** and `@mozia/react-native` **0.3.0**, publishing at launch (breaking type change) |
| iOS 1.0.0 | decodes the receipt as an empty record; a non-empty list `data` is silently lost | Fixed in iOS **1.1.0**, publishing at launch |
| CLI 0.2.0 | prints responses as received | none needed |

None of the launch SDK versions has been published or verified against Core 1.1.2 / 1.2.0
yet; they publish at launch. Until then: check `readable === false` before reading fields
from a write result, do not give `data` the top-level keys `"0"` … `"n-1"`, and with a
pre-launch Android build avoid writes that can return a receipt.

## Using Mozia today

Call the REST API directly. Every example in this documentation uses `curl`, and the
[API reference](/api/) lists the endpoints that exist.
