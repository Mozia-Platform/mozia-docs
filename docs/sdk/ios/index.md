# iOS SDK

> **Mozia** — Official Swift SDK for iOS and macOS. Candidate **0.2.0**, not yet released.

## Installation

::: warning Not installable yet
The repository has **no release tag**, and Swift Package Manager resolves by tag, so there
is no version to depend on. Once the repository is public and a version is tagged:
:::

```swift
dependencies: [
    .package(url: "https://github.com/Mozia-Platform/mozia-ios.git", from: "<tagged version>"),
]
```

## Quick start

```swift
import Mozia

let mozia = Mozia(config: MoziaConfig(
    serverURL: "https://your-mozia-server.com",
    appKey: "your-public-client-key" // javascript_key / client_key — never a secret key
))

let auth = try await mozia.auth.login(appId: 1.asAppId, params: LoginParams(email: "u@x.com", password: "correct-horse-battery"))
let client = mozia.withSession(auth.data.sessionToken)

let records = try await client.records.query(appId: 1.asAppId, collectionId: 1)
try await client.records.create(appId: 1.asAppId, collectionId: 1, data: ["title": "Hello"])
```

## API overview

- **auth** — signup, login, logout, me, withSession
- **records** — query, get, create, update, patch, delete
- **files** — list, upload, getUrl, delete
- **live queries** (Beta) — a socket client is implemented in the 0.2.0 candidate, not yet released; see [Realtime](/sdk/ios/realtime)
- **push**, **functions** — deprecated; fail locally with `CLIENT_UNSUPPORTED` and send no request (Core 1.0 serves them only to a server key)

## Requirements

- iOS 17+ / macOS 12+ (iOS 17 is the minimum for the first release)
- Swift 5.9+

## Repository

[https://github.com/Mozia-Platform/mozia-ios](https://github.com/Mozia-Platform/mozia-ios)
