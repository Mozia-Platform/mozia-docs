# Getting started with Lifecycle Hooks

:::warning Lifecycle Hooks are BETA in Core 1.5.0
Lifecycle Hooks ship in **Core 1.5.0** as **BETA**: the feature is inert until an operator
creates an **active** hook, a **before** hook that cannot be satisfied **fails the write closed**,
and **after** hooks are delivered **at-least-once** — a receiver may see a duplicate, so
deduplicate on `Mozia-Hook-Correlation-Id`. See the [Lifecycle Hooks overview](/lifecycle-hooks/).
:::

This page walks through creating a hook, standing up a receiver, and confirming the first
signed request. Every call here uses a **server API key** holding the `lifecycle_hooks.manage`
capability (or a dashboard session) — never a client app key.

## 1. Create a hook

Register the event, the URL that should receive the request, and whether the hook may transform
the write. The response reveals the **signing secret exactly once** — store it immediately.

```bash
curl -s -X POST https://core.example.com/api/apps/1/lifecycle-hooks \
  -H "X-Mozia-Api-Key: SERVER_KEY" \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"event":"beforeCreate",
       "url":"https://hooks.example.com/mozia/validate",
       "collection_id":7,
       "transform_allowed":true,
       "description":"Validate and normalise new orders"}'
```

The `201` response carries the hook object and the signing secret:

```json
{ "success": true, "data": {
  "hook": {
    "id": 10,
    "event": "beforeCreate",
    "phase": "before",
    "url": "https://hooks.example.com/mozia/validate",
    "collection_id": 7,
    "active": true,
    "priority": 0,
    "timeout_ms": null,
    "transform_allowed": true,
    "description": "Validate and normalise new orders",
    "created_at": "2026-12-17T12:00:00.000000Z",
    "updated_at": "2026-12-17T12:00:00.000000Z"
  },
  "signing_secret": "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"
} }
```

::: danger The signing secret is shown once
`signing_secret` (64 lowercase hex characters — the value above is an obvious placeholder, not
a real secret) is returned **only** in this create response and in a
[rotate-secret](/lifecycle-hooks/contract#rotation) response. It is never present in any other
response, and Core stores it encrypted at rest. If you lose it, rotate to issue a new one.
:::

The `url` must start with `https://` and must resolve to a public destination; otherwise the
call is rejected with `422` ([Security](/lifecycle-hooks/security)). A new hook is `active` by
default — it begins affecting writes immediately, so create it `active: false` first if you want
to test the receiver before it gates live writes.

## 2. Stand up a receiver that verifies the signature

Your endpoint must verify the HMAC signature **against the exact raw request body** before it
trusts anything, then return the right response for the phase. A `beforeCreate` receiver returns
a **decision**; an after-hook receiver returns `2xx`. A minimal before-hook receiver in Node.js:

```js
import express from 'express';
import crypto from 'node:crypto';

const app = express();
const SECRET = process.env.MOZIA_HOOK_SIGNING_SECRET; // the 64-hex value from create/rotate
const REPLAY_WINDOW_SECONDS = 300;

// Capture the RAW body — do not parse then re-serialize before verifying.
app.post('/mozia/validate', express.raw({ type: '*/*' }), (req, res) => {
  const rawBody = req.body; // Buffer of the exact bytes Core signed
  const timestamp = req.get('Mozia-Hook-Timestamp');
  const signature = req.get('Mozia-Hook-Signature'); // "v1=<hex>"

  // 1. Timestamp / replay window.
  const age = Math.abs(Math.floor(Date.now() / 1000) - Number(timestamp));
  if (!timestamp || Number.isNaN(age) || age > REPLAY_WINDOW_SECONDS) {
    return res.status(400).send('stale or missing timestamp');
  }

  // 2. Recompute the signature over "{timestamp}.{rawBody}" and compare in constant time.
  const expected =
    'v1=' +
    crypto
      .createHmac('sha256', Buffer.from(SECRET, 'hex')) // key = hex2bin(secret)
      .update(`${timestamp}.`)
      .update(rawBody)
      .digest('hex');

  const a = Buffer.from(signature ?? '');
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(400).send('bad signature');
  }

  // 3. Only now parse, and make the decision. Respond HTTP 200 with the decision body.
  const event = JSON.parse(rawBody.toString('utf8'));
  const proposed = event.proposed_data ?? {};

  if (!proposed.customer_id) {
    return res.status(200).json({ decision: 'reject', reason: 'customer_id is required' });
  }

  // Normalise the payload (only applied when the hook has transform_allowed).
  return res.status(200).json({
    decision: 'allow',
    data: { ...proposed, status: proposed.status ?? 'pending' },
  });
});

app.listen(8080);
```

See [the hook contract](/lifecycle-hooks/contract) for the full verification rules, a Laravel/PHP
receiver, the exact decision shape, and why you must verify the raw bytes rather than a reparsed
body.

::: tip A before hook must answer HTTP 200
A before hook's receiver must return **HTTP 200** with a JSON `decision`. A non-200 response, a
connection error, a timeout, an unparseable body, or an oversized body is treated as
**fail-closed** — the write fails `422 LIFECYCLE_HOOK_UNAVAILABLE`
([semantics](/lifecycle-hooks/semantics#before-hooks-fail-closed)).
:::

## 3. Trigger the hook

Create, update, or delete a record in the app. Core runs the matching before hooks on the
request path, commits the write, then enqueues the after hooks. You can also send a **synthetic
signed test request** without touching real data:

```bash
curl -s -X POST https://core.example.com/api/apps/1/lifecycle-hooks/10/test \
  -H "X-Mozia-Api-Key: SERVER_KEY" -H 'Accept: application/json'
```

The test sends a signed, SSRF-checked request to the hook and records an execution. It does
**not** write a record ([REST reference](/api/lifecycle-hooks#test-a-hook)).

## 4. Confirm the outcome

Inspect the hook's execution history to see the outcome, status code, and duration:

```bash
curl -s "https://core.example.com/api/apps/1/lifecycle-hooks/10/executions?limit=25&skip=0" \
  -H "X-Mozia-Api-Key: SERVER_KEY" -H 'Accept: application/json'
```

Each execution records an `outcome` — `allowed`, `transformed`, `rejected`, `delivered`,
`failed`, `timeout`, `blocked`, or `skipped` — along with `status_code`, `duration_ms`,
`attempt`, and the `correlation_id` that ties the before and after of one write together. See
[the executions reference](/api/lifecycle-hooks#list-executions).

## Requirements and caveats

- **Before hooks run on the request path.** They add synchronous latency to the write and are
  bounded by a short timeout ([configuration](/lifecycle-hooks/operations#configuration)). Keep
  the receiver fast and decisive.
- **After-hook workers must be running.** After hooks are asynchronous: Core enqueues a delivery
  inside the write's transaction and a persistent queue worker sends it. The dispatch scheduler
  must run too ([Operations](/lifecycle-hooks/operations)).
- **Be idempotent on after hooks.** After delivery is at-least-once; the same correlation id can
  arrive more than once. Deduplicate on `Mozia-Hook-Correlation-Id`.

## Next

- [Managing hooks](/lifecycle-hooks/hooks) — manage a hook over its lifetime
- [Events and ordering](/lifecycle-hooks/events) — which events fire for a write, and in what order
- [The hook contract](/lifecycle-hooks/contract) — the exact request and the decision you return
- [REST API reference](/api/lifecycle-hooks) — every operation and error code
