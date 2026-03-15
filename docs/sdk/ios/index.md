# iOS SDK

> **Mozia** — Official Swift SDK for iOS and macOS.

## Installation

Add via Swift Package Manager:

```swift
dependencies: [
    .package(url: "https://github.com/Mozia-Platform/mozia-ios.git", from: "0.1.0"),
]
```

## Quick start

```swift
import Mozia

let mozia = Mozia(config: MoziaConfig(
    serverURL: "https://your-mozia-server.com",
    appKey: "your-app-key"
))

let auth = try await mozia.auth.login(appId: 1.asAppId, params: LoginParams(email: "u@x.com", password: "secret"))
let client = mozia.withSession(auth.data.sessionToken)

let records = try await client.records.query(appId: 1.asAppId, collectionId: 1)
try await client.records.create(appId: 1.asAppId, collectionId: 1, data: ["title": "Hello"])
```

## API overview

- **auth** — signup, login, logout, me, withSession
- **records** — query, get, create, update, patch, delete
- **files** — list, upload, getUrl, delete
- **push** — send, register
- **functions** — invoke
- **livequerySubscribe** — REST subscribe/unsubscribe

## Requirements

- iOS 15+ / macOS 12+
- Swift 5.9+

## Repository

[https://github.com/Mozia-Platform/mozia-ios](https://github.com/Mozia-Platform/mozia-ios)
