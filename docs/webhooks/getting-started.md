# Getting started with webhooks

:::warning Webhooks are BETA in Core 1.4.0
Webhooks ship in **Core 1.4.0** as **BETA**: Core sends no outbound webhooks until an operator creates a subscription, and delivery is **at-least-once** — a receiver may see a duplicate and ordering is not guaranteed; an HTTP 2xx means the endpoint accepted the request, not that it finished processing it. See the [Webhooks overview](/webhooks/).
:::

This page walks through creating a subscription, standing up a receiver, and confirming the
first signed delivery. Every call here uses a **server API key** holding the `webhooks.manage`
capability (or a dashboard session) — never a client app key.

## 1. Create a subscription

Register the URL that should receive events and the event types you care about. The response
reveals the **signing secret exactly once** — store it immediately.

```bash
curl -s -X POST https://core.example.com/api/apps/1/webhooks \
  -H "X-Mozia-Api-Key: SERVER_KEY" \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"name":"Orders sync",
       "url":"https://hooks.example.com/mozia",
       "events":["record.created","record.updated","record.deleted"]}'
```

The `201` response carries the subscription object and the signing secret:

```json
{ "success": true, "data": {
  "subscription": {
    "id": 10,
    "name": "Orders sync",
    "url": "https://hooks.example.com/mozia",
    "events": ["record.created", "record.updated", "record.deleted"],
    "collection_id": null,
    "enabled": true,
    "secret_version": 1,
    "created_at": "2026-12-09T12:00:00.000000Z",
    "updated_at": "2026-12-09T12:00:00.000000Z"
  },
  "signing_secret": "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"
} }
```

::: danger The signing secret is shown once
`signing_secret` (64 lowercase hex characters — the value above is an obvious placeholder, not
a real secret) is returned **only** in this create response and in a
[rotate-secret](/webhooks/signatures#rotation) response. It is never present in any other
response, and Core stores it encrypted at rest. If you lose it, rotate to issue a new one.
:::

The `url` must start with `https://` and must resolve to a public destination; otherwise the
call is rejected with `422` ([Security](/webhooks/security)).

## 2. Stand up a receiver that verifies the signature

Your endpoint must verify the HMAC signature **against the exact raw request body** before it
trusts anything. A minimal Node.js receiver:

```js
import express from 'express';
import crypto from 'node:crypto';

const app = express();
const SECRET = process.env.MOZIA_WEBHOOK_SIGNING_SECRET; // the 64-hex value from create/rotate
const REPLAY_WINDOW_SECONDS = 300;

// Capture the RAW body — do not parse then re-serialize before verifying.
app.post('/mozia', express.raw({ type: '*/*' }), (req, res) => {
  const rawBody = req.body; // Buffer of the exact bytes Core signed
  const timestamp = req.get('Mozia-Webhook-Timestamp');
  const signature = req.get('Mozia-Webhook-Signature'); // "v1=<hex>"
  const eventId = req.get('Mozia-Webhook-Event-Id');

  // 1. Timestamp / replay window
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

  // 3. Only now parse, and deduplicate on the stable event id.
  const event = JSON.parse(rawBody.toString('utf8'));
  if (alreadyProcessed(eventId)) return res.status(200).send('duplicate ignored');
  recordProcessed(eventId);

  // 4. Acknowledge fast (2xx), then process out of band.
  enqueueForProcessing(event);
  return res.status(200).send('ok');
});

app.listen(8080);
```

See [Signatures](/webhooks/signatures) for the full verification rules, a Laravel/PHP
receiver, and why you must verify the raw bytes rather than a reparsed body.

## 3. Trigger an event

Create, update, or delete a record in the app. Core builds the event envelope, enqueues one
delivery per matching subscription, and a worker sends the signed request. You can also send a
**synthetic test delivery** without touching real data:

```bash
curl -s -X POST https://core.example.com/api/apps/1/webhooks/10/test \
  -H "X-Mozia-Api-Key: SERVER_KEY" -H 'Accept: application/json'
```

The `202` response returns the enqueued test delivery object. The test request is signed and
SSRF-checked exactly like a real delivery.

## 4. Confirm delivery

Inspect the subscription's delivery history to see the outcome, status code, and attempt
count:

```bash
curl -s https://core.example.com/api/apps/1/webhooks/10/deliveries \
  -H "X-Mozia-Api-Key: SERVER_KEY" -H 'Accept: application/json'
```

See [Delivery and retries](/webhooks/delivery) for the delivery states and what to do when a
delivery is `failed`.

## Requirements and caveats

- **Workers must be running.** Deliveries are asynchronous: Core enqueues them and a
  persistent queue worker sends them. The dispatch scheduler must run too. See
  [Operations](/webhooks/operations).
- **Acknowledge quickly.** Return a `2xx` as soon as you have accepted the event, then do the
  real work out of band. A slow receiver risks a timeout and a retry.
- **Be idempotent.** Delivery is at-least-once; the same event id can arrive more than once.
  Deduplicate on `Mozia-Webhook-Event-Id`.

## Next

- [Subscriptions](/webhooks/subscriptions) — manage the subscription over its lifetime
- [Events and the envelope](/webhooks/events) — the exact payload you will receive
- [REST API reference](/api/webhooks) — every operation and error code
