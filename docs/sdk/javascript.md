# JavaScript SDK

> **@mozia/js** `v0.2.0` — Official Mozia SDK for JavaScript and TypeScript.

## Installation

```bash
npm install @mozia/js
```

## Quick start

```ts
import { Mozia } from '@mozia/js';

const mozia = new Mozia({
  serverURL: 'https://your-mozia-server.com',
  appKey: 'your-app-key',
});

// Records
const { data: records } = await mozia.records.query(appId, collectionId, {
  where: { status: 'active' },
  limit: 10,
});

// Create and patch need a session client — see "With session" below
await client.records.create(appId, collectionId, { title: 'Hello' });
await client.records.patch(appId, collectionId, recordId, { status: 'archived' });
```

## Configuration

| Option | Type | Description |
|--------|------|-------------|
| `serverURL` | string | Base URL of the Mozia API |
| `appKey` | string | Public key for clients (`javascript_key`, `client_key`, `dotnet_key`); never a secret key |
| `sessionToken` | string | App-user session token — required for every write |
| `reverbKey` | string | Optional broadcaster key for LiveQuery transport |
| `reverbHost` | string | WebSocket host |
| `reverbPort` | number | WebSocket port |
| `reverbSecure` | boolean | Use wss |

## With session (app user)

```ts
const { data } = await mozia.auth.login(appId, {
  email: 'user@example.com',
  password: 'secret',
});
const client = mozia.withSession(data.session_token);
// client uses the session for ACL-aware reads and for all writes
```

Reads work with the public key alone **only on collections opened to public keys**
(`public_key_permissions.read`); anything else returns 404. Writes never work with a public key:
`records.create`, `records.update`, `records.patch`, `records.delete` and `files.upload` are
authorized by the app-user session and the record's ACL, and return 403 without one.
::: warning Nothing is readable by default
A public key reads a collection only where `public_key_permissions.read` is set on it, and a
signed-in app user only where `app_user_permissions.read` is set. There is no backfill: after
upgrading, every existing collection is closed to both until an administrator opens it. Grant it
with `mozia collections permissions --app <id> --collection <id> --public-read`, or a
`PUT /api/apps/{app}/collections/{id}` with a server-side key.
:::


## API overview

- **auth** — signup, login, logout, me, withSession
- **records** — query, get, create, update, patch, delete
- **files** — list, upload, getUrl, delete
- **push** — send, register
- **functions** — invoke
- **livequery** — subscribe (realtime)

## Next

- [iOS SDK](/sdk/ios/) — Swift for iOS/macOS
- [Android SDK](/sdk/android/) — Kotlin for Android
- [Authentication](/sdk/authentication)
- [Queries](/sdk/queries)
- [Realtime](/sdk/realtime)
