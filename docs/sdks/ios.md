# iOS and Swift

## Status

**1.2.0**, the version this page describes, ships with Core 1.3.0 and is
**published** — tagged `1.2.0` of `Mozia-Platform/mozia-ios`. It works
with Mozia Core 1.0.0 and later; the 1.0.0 line was qualified against Core 1.1.0 (on macOS,
76/76 unit tests and 12/12 live checks; in the iOS 26 Simulator, the unit tests, 10/10 live
checks and a 12-step smoke app). The 1.1.0 line added the record-receipt / list-`data` fix,
a 1.1.1 maintenance release fixed a `RecordsAPI.search()` compilation defect in 1.1.0, and the
current 1.2.0 line carries both. Use **1.2.0** for Core 1.3.0 push support.

## Runtime and platform

| | |
|---|---|
| Swift tools | 5.9 |
| iOS | 17 or newer |
| macOS | 12 or newer |
| Dependencies | **none** — Foundation only |

The API is `async`/`await` throughout.

## Install

With Swift Package Manager, in `Package.swift`:

```swift
.package(url: "https://github.com/Mozia-Platform/mozia-ios.git", from: "1.2.0")
```

(the current tag is `1.2.0`) and add the `Mozia` product to your target. In Xcode:
File → Add Package Dependencies, the same URL, rule "Up to Next Major Version" from 1.2.0.
The package is SwiftPM only (no
CocoaPods podspec, no Carthage or XCFramework).

## Initialize

```swift
import Mozia

let mozia = Mozia(config: MoziaConfig(
    serverURL: "https://your-mozia-server.example",
    appKey: "mz_js_your_public_key"
))
```

Never ship a `rest_api_key` or `master_key` in an app binary — it can be read
straight out of the bundle.

## Authenticate

```swift
let auth = try await mozia.auth.login(
    appId: appId,
    params: LoginParams(email: "ada@example.test", password: "correct horse battery staple")
)

let client = mozia.withSession(auth.data.sessionToken)
```

`SignupParams` requires `name`, `email`, `password` and `passwordConfirmation`.

## Create and read records

```swift
_ = try await client.records.create(
    appId: appId,
    collectionId: collectionId,
    data: ["title": "From iOS", "done": false, "priority": 2]
)

let page = try await client.records.query(
    appId: appId,
    collectionId: collectionId,
    params: QueryParams(where: ["done": false], order: "-priority")
)

for record in page.data {
    print(record.data["title"] ?? "")
}
```

`record.data` is `[String: AnyCodable]`, so unwrap through the `AnyCodable` value
rather than casting straight to `String`.

A **public key alone returns an empty list** for owner-scoped records.

## Handle errors

```swift
do {
    _ = try await client.records.create(appId: appId, collectionId: collectionId, data: ["body": "no title"])
} catch let error as MoziaError {
    print(error.status, error.code ?? "", error.message)
}
```

`MoziaError` carries `message`, `status`, optional `code` and optional field
`errors`.

## Realtime (Beta)

Since 1.1.0 the SDK includes a Pusher-protocol socket client for live queries. It registers the subscription with Core, connects to
your Reverb server and authorises the private channel Core returns. Pass the Reverb
app key, host, port and TLS flag of your deployment explicitly. A deployment without a
transport refuses the subscription with `503 REALTIME_UNAVAILABLE`. See
[Realtime](../guide/realtime) for the delivery guarantees.

## Push and functions

Not available to a client app. Mozia Core serves push only to a server key (where it
answers `501`) and functions only to a dashboard session, and the SDK must never hold
either. Since 1.1.0, `push` and `functions` are deprecated and
fail **locally, without a request**, with `MoziaError` code `CLIENT_UNSUPPORTED` and no
HTTP status.

Registering **this device** for push, however, is a published client capability: use
`Mozia.installations` (and the optional `MoziaPushTokenManager`) with an app-user session.
Push is **Beta** and disabled by default — see [Push — iOS SDK](/push/sdk-ios).

## Known limitations

- The 1.0.0 line was verified in the iOS 26 Simulator; the iOS 17 and 18 runtimes were not
  run, and re-verification of the current 1.2.0 line against Core 1.3.0 is pending. **Physical-device behaviour is not verified**,
  nor is background execution.
- No Objective-C bridging header; this is a Swift-only package.

## Full API

See the [API reference](../api/). `Mozia` exposes `auth`, `records`, `files` and
live queries. `push` and `functions` remain only for source compatibility and fail
locally with `CLIENT_UNSUPPORTED` (see [Push and functions](#push-and-functions)).
