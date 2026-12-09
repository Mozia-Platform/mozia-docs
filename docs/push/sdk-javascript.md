# Push — JavaScript SDK

`@mozia/js` covers both sides of push: the **client** installation methods (app key +
session) and, through `MoziaServer`, the **server** provider and send methods (server
key). The two must not be mixed in one process — a server key never belongs in a browser.

::: warning Push is BETA in Core 1.3.0 — clients register, servers send
Core 1.3.0 ships push as a **Beta** capability: disabled by default, not production-stable,
real-device delivery not independently verified (provider acceptance is not device receipt,
duplicate delivery is possible, no exactly-once). Until an operator enables push per app, the
push endpoints answer `501 PUSH_UNAVAILABLE`. **Clients register their own device** with the
published `installations.*` methods below (app-user session, `/me/installation`). **Sending is
server-side only:** it needs a privileged server API key, so `@mozia/js`'s client `push`/`functions`
methods fail locally with `CLIENT_UNSUPPORTED` — send from your server (`MoziaServer` with a server
key) or via the [REST API](/api/push), [CLI](/push/cli) or dashboard. Never ship a server key in a
browser or mobile app.
:::

## Client: installations

The client installation methods require a session — call `mozia.withSession(token)` first.
They never send `app_user_id`; ownership comes from the session.

```ts
import { Mozia } from '@mozia/js';

const mozia = new Mozia({
  serverURL: 'https://your-mozia-server.com',
  appKey: 'your-public-app-key',
}).withSession(sessionToken);

// Register this device
await mozia.installations.register(appId, {
  deviceToken: 'DEVICE_TOKEN',
  deviceType: 'web',        // 'ios' | 'android' | 'web' | 'desktop'
  pushType: 'fcm',          // optional: 'fcm' | 'apns'
  appVersion: '1.4.0',      // optional
  locale: 'en-GB',          // optional
});

// Rotate the token on refresh
await mozia.installations.updateToken(appId, 'NEW_DEVICE_TOKEN');

// Update metadata only
await mozia.installations.updateMetadata(appId, {
  deviceType: 'web', pushType: 'fcm', appVersion: '1.5.0', locale: 'fr-FR',
});

// Remove on logout (while the session is still valid)
await mozia.installations.remove(appId);
```

| Method | Calls |
| --- | --- |
| `installations.register(appId, { deviceToken, deviceType, pushType?, appVersion?, locale? })` | `POST /me/installation` |
| `installations.updateToken(appId, deviceToken)` | `PATCH /me/installation` |
| `installations.updateMetadata(appId, { deviceType?, pushType?, appVersion?, locale? })` | `PATCH /me/installation` |
| `installations.remove(appId)` | `DELETE /me/installation` |

### No session → local failure

Without `mozia.withSession(token)`, an installation call fails **locally, with no request
sent**: a `MoziaError` with **status `0`** and code **`UNAUTHENTICATED`**. Catch it and
prompt the user to sign in, then register.

```ts
try {
  await mozia.installations.register(appId, { deviceToken, deviceType: 'web' });
} catch (e) {
  if (e.code === 'UNAUTHENTICATED') { /* no session: defer until signed in */ }
}
```

### Client cannot send

On a client `Mozia` instance, `push.send` and `push.register` (privileged operations)
stay **`CLIENT_UNSUPPORTED`** — they fail locally and never send a server-key request from
a client. Sending is a server operation; see below.

## Server: providers and send {#server-providers-and-send}

`MoziaServer` is **server-only**. It is imported from its own entry point, `@mozia/js/server`, so it
never enters a browser or React Native bundle; it is **not** re-exported from `@mozia/react-native`.
A separate entry point is a packaging boundary, not a safety net — it does not stop you from putting
a server key in a mobile app, so never do that. Construct it with a server key.

```ts
import { MoziaServer } from '@mozia/js/server';

const server = new MoziaServer({
  serverURL: 'https://your-mozia-server.com',
  apiKey: process.env.MOZIA_SERVER_KEY!, // never bundled into a client
});

// Send to specific installations
await server.push.send(appId, {
  title: 'Order shipped',
  body: 'Your order is on its way',
  data: { orderId: '1234' },
  installationIds: [42, 43],
  idempotencyKey: 'order-1234-shipped',
});
```

### Targeting — exactly one

Pass exactly one target. Missing, empty or conflicting targets are a `422` and **never**
broadcast.

| SDK target | Wire field |
| --- | --- |
| `{ installationIds: [...] }` | `installation_ids` |
| `{ appUserIds: [...] }` | `app_user_ids` |
| `{ channels: [...] }` | `channels` |
| `{ all: true }` | `broadcast: true` |

`{ all: true }` maps to `broadcast: true` — an explicit broadcast, never implicit.

### Server methods

| Method | Calls |
| --- | --- |
| `server.installations.*` | privileged `…/installations` management |
| `server.push.send(appId, { title, body, data?, <one target>, idempotencyKey? })` | `POST /push/send` |
| `server.push.schedule(appId, { ..., scheduledAt })` | `POST /push/send` with `scheduled_at` |
| `server.push.listNotifications(appId, ...)` | `GET /push/notifications` |
| `server.push.getNotification(appId, id)` | `GET /push/notifications/{id}` |
| `server.push.cancel(appId, id)` | `DELETE /push/notifications/{id}` |
| `server.push.retry(appId, id)` | `POST /push/notifications/{id}/retry` |

### Server errors

Server calls raise `MoziaError` carrying the HTTP `status` and `code` — for example
`501 PUSH_UNAVAILABLE` when no enabled, configured provider matches the targets, or
`409 PUSH_IDEMPOTENCY_CONFLICT` when an idempotency key is reused with a different payload.
Provider configuration uses `server.push` provider methods against
[`…/push/providers`](/api/push#providers).

## Errors reference

`MoziaError` carries `status`, `code`, per-field `errors` and `retryAfter`.

| Code | Status | Where |
| --- | --- | --- |
| `UNAUTHENTICATED` | `0` (local) | Client install with no session |
| `CLIENT_UNSUPPORTED` | — (local) | `push.send` / `push.register` on a client instance |
| `INSTALLATION_OWNERSHIP_CONFLICT` | `409` | Install owned by another user |
| `INSTALLATION_TOKEN_CONFLICT` | `409` | Token already registered elsewhere |
| `PUSH_UNAVAILABLE` | `501` | No enabled, configured provider for the targets |
| `PUSH_IDEMPOTENCY_CONFLICT` | `409` | Idempotency key reused with a conflicting payload |

## Related

- [Device lifecycle](/push/lifecycle) · [REST API reference](/api/push)
- [React Native push](/push/sdk-react-native) · [Security](/push/security)
