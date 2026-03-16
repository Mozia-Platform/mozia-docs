# SDK Installation

Mozia provides official SDKs for JavaScript/TypeScript, iOS, and Android.

## JavaScript / TypeScript

```bash
npm install @mozia/js
```

## iOS (Swift)

Add via Swift Package Manager in Xcode:

```
https://github.com/Mozia-Platform/mozia-ios
```

## Android (Kotlin)

Add to your app's `build.gradle.kts`:

```kotlin
implementation("io.mozia:android:0.1.0")  // when published
```

Or use the [local module](https://github.com/Mozia-Platform/mozia-android) for development.

## Quick setup

```ts
import { Mozia } from '@mozia/js';

const mozia = new Mozia({
  serverURL: 'https://your-mozia-server.com',
  appKey: 'your-app-key',
});

const appId = 1;
const collectionId = 1;

// Query records
const { data: records } = await mozia.records.query(appId, collectionId, {
  limit: 10,
});

// Create record
await mozia.records.create(appId, collectionId, {
  title: 'Hello Mozia',
});
```

## Configuration

| Option | Required | Description |
|--------|----------|-------------|
| `serverURL` | Yes | Base URL (e.g. `https://your-mozia-server.com`) |
| `appKey` | Yes | REST API Key |
| `sessionToken` | No | App user session for ACL |
| `reverbKey` | No | For LiveQuery (WebSocket) |
| `reverbHost` | No | WebSocket host |
| `reverbPort` | No | WebSocket port |
| `reverbSecure` | No | Use wss |

## Next

- [JavaScript SDK](/sdk/javascript) — Full API reference
- [iOS SDK](/sdk/ios/) — Swift for iOS/macOS
- [Android SDK](/sdk/android/) — Kotlin for Android
- [Authentication](/sdk/authentication)
- [Quick Start](/getting-started/quick-start)
