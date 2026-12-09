# Webhooks — JavaScript server SDK

::: warning Upcoming in Core 1.4.0 — not in the current release
Webhook management is part of the **unreleased** Core 1.4.0 contract. The current public
release is **Core 1.3.0**, and webhook management is **not** in the currently published
`@mozia/js`. The surface below documents the frozen operation set so you can build against it;
the final method names ship with a future SDK release. See the [Webhooks overview](/webhooks/).
:::

Webhook management is **server-side only**. It is exposed through `@mozia/js`'s server client
(`MoziaServer`), which authenticates with a **server API key** holding the
`webhooks.read` / `webhooks.manage` capabilities. A server key must never ship in a browser or
mobile app, so these methods are not part of the client surface.

## Setup

```ts
import { MoziaServer } from '@mozia/js/server';

const server = new MoziaServer({
  serverURL: 'https://your-mozia-server.com',
  apiKey: process.env.MOZIA_SERVER_KEY, // a server key with webhooks.read / webhooks.manage
});
```

The server client reuses the same server API-key transport as the rest of the server SDK — it
does not open a second HTTP client.

## Managing subscriptions

```ts
const appId = 1;

// List (paginated)
const { data, meta } = await server.webhooks.list(appId, { limit: 25, skip: 0 });

// Create — the signing secret is returned exactly once. Store it now.
const created = await server.webhooks.create(appId, {
  name: 'Orders sync',
  url: 'https://hooks.example.com/mozia',
  events: ['record.created', 'record.updated', 'record.deleted'],
  collectionId: 7, // optional; must belong to the app
});
const signingSecret = created.signingSecret; // 64-hex, shown once — persist securely
const subscription = created.subscription;

// Read one
const one = await server.webhooks.get(appId, subscription.id);

// Partial update (no signing_secret field here)
await server.webhooks.update(appId, subscription.id, {
  events: ['record.created', 'record.updated'],
  enabled: true,
});

// Enable / disable
await server.webhooks.enable(appId, subscription.id);
await server.webhooks.disable(appId, subscription.id);

// Rotate the signing secret — new secret returned exactly once
const rotated = await server.webhooks.rotateSecret(appId, subscription.id);
const newSecret = rotated.signingSecret; // store it; secret_version incremented

// Delete (soft delete)
await server.webhooks.delete(appId, subscription.id);
```

## Deliveries

```ts
// History (paginated)
const deliveries = await server.webhooks.deliveries.list(appId, subscription.id, { limit: 25, skip: 0 });

// Inspect one delivery
const delivery = await server.webhooks.deliveries.get(appId, subscription.id, deliveryId);

// Retry a failed / cancelled delivery (409 if it is delivered or in flight)
await server.webhooks.deliveries.retry(appId, subscription.id, deliveryId);

// Send a synthetic test delivery (signed, SSRF-checked)
const test = await server.webhooks.test(appId, subscription.id);
```

## One-time secret handling and redaction

- `create` and `rotateSecret` are the **only** methods that return a `signingSecret`. No read
  method returns it. Persist it to your secret store on the spot.
- Keep the secret out of logs. When you log a created or rotated subscription, redact the
  `signingSecret` field.
- The signing secret is what your receiver uses to verify requests — see
  [Signatures](/webhooks/signatures).

## Operation reference

| Method | REST operation |
| --- | --- |
| `webhooks.list(appId, { limit?, skip? })` | [`GET …/webhooks`](/api/webhooks#list-subscriptions) |
| `webhooks.create(appId, { name?, url, events, collectionId? })` | [`POST …/webhooks`](/api/webhooks#create-a-subscription) |
| `webhooks.get(appId, id)` | [`GET …/webhooks/{id}`](/api/webhooks#show-a-subscription) |
| `webhooks.update(appId, id, { … })` | [`PATCH …/webhooks/{id}`](/api/webhooks#update-a-subscription) |
| `webhooks.enable(appId, id)` | [`POST …/webhooks/{id}/enable`](/api/webhooks#enable-a-subscription) |
| `webhooks.disable(appId, id)` | [`POST …/webhooks/{id}/disable`](/api/webhooks#disable-a-subscription) |
| `webhooks.rotateSecret(appId, id)` | [`POST …/webhooks/{id}/rotate-secret`](/api/webhooks#rotate-secret) |
| `webhooks.delete(appId, id)` | [`DELETE …/webhooks/{id}`](/api/webhooks#delete-a-subscription) |
| `webhooks.deliveries.list(appId, id, { limit?, skip? })` | [`GET …/deliveries`](/api/webhooks#list-deliveries) |
| `webhooks.deliveries.get(appId, id, deliveryId)` | [`GET …/deliveries/{delivery}`](/api/webhooks#show-a-delivery) |
| `webhooks.deliveries.retry(appId, id, deliveryId)` | [`POST …/deliveries/{delivery}/retry`](/api/webhooks#retry-a-delivery) |
| `webhooks.test(appId, id)` | [`POST …/webhooks/{id}/test`](/api/webhooks#test-a-subscription) |

## Next

- [REST API reference](/api/webhooks) — the operations these methods call
- [CLI](/webhooks/cli) — the same operations from a terminal
- [Signatures](/webhooks/signatures) — verify deliveries in your receiver
