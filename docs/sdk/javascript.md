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

// Create
await mozia.records.create(appId, collectionId, { title: 'Hello' });

// Patch (partial update)
await mozia.records.patch(appId, collectionId, recordId, { status: 'archived' });
```

## Configuration

| Option | Type | Description |
|--------|------|-------------|
| `serverURL` | string | Base URL of the Mozia API |
| `appKey` | string | REST API Key |
| `sessionToken` | string | App user session (optional) |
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
// client uses session for ACL-aware requests
```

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
