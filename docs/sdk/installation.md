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
  appKey: 'your-javascript-key', // public key — safe to ship
});

const appId = 1;
const collectionId = 1;

// Query records
const { data: records } = await mozia.records.query(appId, collectionId, {
  limit: 10,
});

// Writes require a signed-in app user. A public key alone cannot create,
// update or delete records, or upload files — the server returns 403.
const { data } = await mozia.auth.login(appId, {
  email: 'user@example.com',
  password: 'secret',
});
const client = mozia.withSession(data.session_token);

await client.records.create(appId, collectionId, {
  title: 'Hello Mozia',
});
```

::: danger Never ship a secret key in a client
`rest_api_key`, `master_key`, `webhook_key` and `file_key` are **server-side** credentials. Anyone
who opens your bundle, decompiles your app or reads network traffic has them, and they carry write
access to every record in the app. Client applications use a public key
(`javascript_key`, `client_key` or `dotnet_key`) plus an app-user session token.
:::

## Configuration

| Option | Required | Description |
|--------|----------|-------------|
| `serverURL` | Yes | Base URL (e.g. `https://your-mozia-server.com`) |
| `appKey` | Yes | Public key for clients (`javascript_key`, `client_key`, `dotnet_key`). Secret keys such as `rest_api_key` are server-side only. |
| `sessionToken` | No | App-user session token. **Required for any write** — create, update, delete and file upload. |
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
