# SDK Installation

Mozia has SDKs for JavaScript/TypeScript, React Native, Flutter, iOS and Android, plus a
CLI. **None is published in the version this site documents.**

| SDK | Package | Candidate | Install today |
|-----|---------|-----------|---------------|
| JavaScript / TypeScript | `@mozia/js` | 0.3.0 | `npm install @mozia/js` installs the older **0.2.0**; 0.3.0 is not published |
| React Native | `@mozia/react-native` | 0.2.0 | not published; needs `@mozia/js` 0.3.0 first |
| Flutter | `mozia_flutter` | 0.2.0 | not on pub.dev |
| iOS (Swift) | `Mozia` (Swift package) | 0.2.0 | no release tag, so Swift Package Manager cannot resolve it |
| Android (Kotlin) | `io.mozia:mozia-android` (provisional) | 0.2.0 | no artifact on Maven Central or elsewhere |
| CLI | `mozia-cli` | 0.2.0 | `npm install -g mozia-cli` installs the older **0.1.0** |

Checked against the registries on 2026-11-22. No SDK is part of the Core 1.0 support
contract; the REST API is the supported interface. See Core's
[SDK status](https://github.com/Mozia-Platform/mozia-core/blob/main/docs-site/sdks/index.md).

## JavaScript / TypeScript

```bash
npm install @mozia/js
```

This installs 0.2.0. The examples on this site use the 0.3.0 API (signup with `name` and
`passwordConfirmation`, `onError` on live queries, typed error codes).

## iOS, Android, React Native, Flutter

Not installable yet. Do not substitute a Git dependency on the private repositories. Once
released:

```swift
// iOS — Swift Package Manager, once a version is tagged
.package(url: "https://github.com/Mozia-Platform/mozia-ios", from: "<tagged version>")
```

```kotlin
// Android — once an artifact is published; coordinates are provisional
implementation("io.mozia:mozia-android:<published version>")
```

```bash
# React Native — once @mozia/js 0.3.0 and @mozia/react-native are published
npm install @mozia/react-native @mozia/js @react-native-community/netinfo
```

```yaml
# Flutter — once published to pub.dev
dependencies:
  mozia_flutter: ^<published version>
```

## Push and functions

Not available to client SDKs. Core 1.0 serves them only to a server key, which a client
must never hold. In the candidates the `push` and `functions` methods are deprecated and
fail locally, without a request, with code `CLIENT_UNSUPPORTED`. See
[Push Notifications](/sdk/push-notifications) and [Cloud Functions](/sdk/cloud-functions).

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
  password: 'correct-horse-battery',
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
| `reverbKey` | For LiveQuery | Your Reverb app key — required to subscribe, no default |
| `reverbHost` | For LiveQuery | Host clients reach Reverb on |
| `reverbPort` | For LiveQuery | Reverb port — no default |
| `reverbSecure` | For LiveQuery | `true` for wss |

## Next

- [JavaScript SDK](/sdk/javascript) — Full API reference
- [iOS SDK](/sdk/ios/) — Swift for iOS/macOS
- [Android SDK](/sdk/android/) — Kotlin for Android
- [React Native](/sdk/react-native)
- [Flutter](/sdk/flutter)
- [Authentication](/sdk/authentication)
- [Quick Start](/getting-started/quick-start)
