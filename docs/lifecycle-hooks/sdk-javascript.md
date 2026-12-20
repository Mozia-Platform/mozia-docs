# Lifecycle Hooks — JavaScript server SDK

:::warning Lifecycle Hooks are BETA in Core 1.5.0
Lifecycle Hooks ship in **Core 1.5.0** as **BETA**: the feature is inert until an operator
creates an **active** hook, a **before** hook that cannot be satisfied **fails the write closed**,
and **after** hooks are delivered **at-least-once** — deduplicate on `Mozia-Hook-Correlation-Id`.
See the [Lifecycle Hooks overview](/lifecycle-hooks/).
:::

Lifecycle-hook management is **server-side only**. It is exposed through `@mozia/js`'s server
client (`MoziaServer`), which authenticates with a **server API key** holding the
`lifecycle_hooks.read` / `lifecycle_hooks.manage` capabilities. A server key must never ship in a
browser or mobile app, so these methods are not part of the client surface — the same boundary as
[webhooks](/webhooks/sdk-javascript).

## Setup

```ts
import { MoziaServer } from '@mozia/js/server';

const server = new MoziaServer({
  serverURL: 'https://your-mozia-server.com',
  apiKey: process.env.MOZIA_SERVER_KEY, // a server key with lifecycle_hooks.read / lifecycle_hooks.manage
});
```

The server client reuses the same server API-key transport as the rest of the server SDK — it
does not open a second HTTP client.

## Managing hooks

```ts
const appId = 1;

// List (paginated)
const { data, meta } = await server.lifecycleHooks.list(appId, { limit: 25, skip: 0 });

// Create — the signing secret is returned exactly once. Store it now.
const created = await server.lifecycleHooks.create(appId, {
  event: 'beforeCreate',
  url: 'https://hooks.example.com/mozia/validate',
  collectionId: 7,              // optional; must belong to the app. Omit for app-wide
  transformAllowed: true,       // before only — may the hook replace the write payload?
  priority: 0,                  // optional run order within the event
  description: 'Validate and normalise new orders',
});
const signingSecret = created.signingSecret; // 64-hex, shown once — persist securely
const hook = created.hook;

// Read one
const one = await server.lifecycleHooks.get(appId, hook.id);

// Partial update (no signing_secret field; event/phase are immutable)
await server.lifecycleHooks.update(appId, hook.id, {
  priority: 10,
  transformAllowed: false,
});

// Activate / deactivate
await server.lifecycleHooks.activate(appId, hook.id);
await server.lifecycleHooks.deactivate(appId, hook.id);

// Rotate the signing secret — new secret returned exactly once
const rotated = await server.lifecycleHooks.rotateSecret(appId, hook.id);
const newSecret = rotated.signingSecret; // store it

// Delete
await server.lifecycleHooks.delete(appId, hook.id);
```

## Diagnostics and testing

```ts
// Execution history (paginated) — outcomes, status codes, durations, correlation ids
const executions = await server.lifecycleHooks.executions(appId, hook.id, { limit: 25, skip: 0 });

// Send a synthetic signed test request (SSRF-checked; records an execution; writes no record)
const test = await server.lifecycleHooks.test(appId, hook.id);
```

## One-time secret handling and redaction

- `create` and `rotateSecret` are the **only** methods that return a `signingSecret`. No read
  method returns it. Persist it to your secret store on the spot.
- Keep the secret out of logs. When you log a created or rotated hook, redact the `signingSecret`
  field.
- The signing secret is what your receiver uses to verify requests — see
  [the hook contract](/lifecycle-hooks/contract).

## Operation reference

| Method | REST operation |
| --- | --- |
| `lifecycleHooks.list(appId, { limit?, skip? })` | [`GET …/lifecycle-hooks`](/api/lifecycle-hooks#list-hooks) |
| `lifecycleHooks.create(appId, { event, url, collectionId?, transformAllowed?, priority?, timeoutMs?, description?, active? })` | [`POST …/lifecycle-hooks`](/api/lifecycle-hooks#create-a-hook) |
| `lifecycleHooks.get(appId, id)` | [`GET …/lifecycle-hooks/{hook}`](/api/lifecycle-hooks#show-a-hook) |
| `lifecycleHooks.update(appId, id, { … })` | [`PATCH …/lifecycle-hooks/{hook}`](/api/lifecycle-hooks#update-a-hook) |
| `lifecycleHooks.activate(appId, id)` | [`POST …/lifecycle-hooks/{hook}/activate`](/api/lifecycle-hooks#activate-a-hook) |
| `lifecycleHooks.deactivate(appId, id)` | [`POST …/lifecycle-hooks/{hook}/deactivate`](/api/lifecycle-hooks#deactivate-a-hook) |
| `lifecycleHooks.rotateSecret(appId, id)` | [`POST …/lifecycle-hooks/{hook}/rotate-secret`](/api/lifecycle-hooks#rotate-secret) |
| `lifecycleHooks.delete(appId, id)` | [`DELETE …/lifecycle-hooks/{hook}`](/api/lifecycle-hooks#delete-a-hook) |
| `lifecycleHooks.executions(appId, id, { limit?, skip? })` | [`GET …/lifecycle-hooks/{hook}/executions`](/api/lifecycle-hooks#list-executions) |
| `lifecycleHooks.test(appId, id)` | [`POST …/lifecycle-hooks/{hook}/test`](/api/lifecycle-hooks#test-a-hook) |

## Next

- [REST API reference](/api/lifecycle-hooks) — the operations these methods call
- [CLI](/lifecycle-hooks/cli) — the same operations from a terminal
- [The hook contract](/lifecycle-hooks/contract) — verify requests in your receiver
