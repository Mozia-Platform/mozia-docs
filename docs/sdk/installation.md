# SDK Installation

Install the official Mozia JavaScript/TypeScript SDK.

## Install

```bash
npm install @mozia/js
```

## Quick setup

```ts
import { Mozia } from '@mozia/js';

const mozia = new Mozia({
  serverURL: 'https://api.mozia.io',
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
| `serverURL` | Yes | Base URL (e.g. `https://api.mozia.io`) |
| `appKey` | Yes | REST API Key |
| `sessionToken` | No | App user session for ACL |
| `reverbKey` | No | For LiveQuery (WebSocket) |
| `reverbHost` | No | WebSocket host |
| `reverbPort` | No | WebSocket port |
| `reverbSecure` | No | Use wss |

## Next

- [JavaScript SDK](/sdk/javascript) — Full API reference
- [Authentication](/sdk/authentication)
- [Quick Start](/getting-started/quick-start)
