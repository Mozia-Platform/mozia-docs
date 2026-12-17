# Signatures, rotation, and deduplication

:::warning Webhooks are BETA in Core 1.4.0
Webhooks ship in **Core 1.4.0** as **BETA**: Core sends no outbound webhooks until an operator creates a subscription, and delivery is **at-least-once** — a receiver may see a duplicate and ordering is not guaranteed; an HTTP 2xx means the endpoint accepted the request, not that it finished processing it. See the [Webhooks overview](/webhooks/).
:::

Every webhook request is signed with HMAC-SHA256 so your receiver can confirm it came from
Core and was not tampered with. Verification is mandatory: an endpoint that does not verify the
signature will accept forged requests.

## Request headers {#headers}

| Header | Example | Purpose |
| --- | --- | --- |
| `Content-Type` | `application/json` | Body media type |
| `User-Agent` | `Mozia-Webhooks/1.0` | Identifies the Core sender |
| `Mozia-Webhook-Id` | `9981.2` | `<delivery id>.<attempt>` — changes every attempt |
| `Mozia-Webhook-Event-Id` | `01JEXAMPLE0ULID0VALUE0HERE` | The envelope ULID — **deduplicate on this** |
| `Mozia-Webhook-Timestamp` | `1765286096` | Unix seconds, part of the signed material |
| `Mozia-Webhook-Signature` | `v1=<hex>` | The HMAC signature |

## The signature format

```
Mozia-Webhook-Signature: v1=<hex>

hex = hmac_sha256( key = hex2bin(secret), message = "{timestamp}.{rawBody}" )
```

Three things are essential and easy to get wrong:

1. **The key is the hex-decoded secret.** The signing secret is 64 lowercase hex characters;
   the HMAC key is its 32 raw bytes (`hex2bin(secret)`), **not** the hex string itself.
2. **The signed message is `"{timestamp}.{rawBody}"`** — the `Mozia-Webhook-Timestamp`
   header value, a literal `.`, then the exact raw request body.
3. **`rawBody` is the exact bytes received.** Do **not** parse the JSON and re-serialize it
   before verifying — any reformatting (key order, whitespace, slash or Unicode escaping)
   changes the bytes and breaks the signature. Capture the raw body and verify that.

## Verifying a request

The steps, in order:

1. Read `Mozia-Webhook-Timestamp` and reject the request if it is missing or outside the
   replay window (default **300 seconds** — see
   [`replay_window_seconds`](/webhooks/operations#configuration)).
2. Recompute `v1=hmac_sha256(hex2bin(secret), "{timestamp}.{rawBody}")` over the **raw** body.
3. Compare the recomputed value to the `Mozia-Webhook-Signature` header with a **constant-time**
   comparison.
4. Only after the signature verifies, parse the body and **deduplicate** on
   `Mozia-Webhook-Event-Id`.
5. Return `2xx` promptly; do the real work out of band.

### Node.js receiver

```js
import express from 'express';
import crypto from 'node:crypto';

const app = express();
const SECRET = process.env.MOZIA_WEBHOOK_SIGNING_SECRET; // 64-hex value from create/rotate
const REPLAY_WINDOW_SECONDS = 300;

// express.raw gives you the exact bytes. Never express.json() before verifying.
app.post('/mozia', express.raw({ type: '*/*' }), (req, res) => {
  const rawBody = req.body; // Buffer
  const timestamp = req.get('Mozia-Webhook-Timestamp');
  const signature = req.get('Mozia-Webhook-Signature'); // "v1=<hex>"
  const eventId = req.get('Mozia-Webhook-Event-Id');

  // 1. Replay window.
  const now = Math.floor(Date.now() / 1000);
  const age = Math.abs(now - Number(timestamp));
  if (!timestamp || Number.isNaN(age) || age > REPLAY_WINDOW_SECONDS) {
    return res.status(400).send('stale or missing timestamp');
  }

  // 2. Recompute over "{timestamp}.{rawBody}", key = hex2bin(secret).
  const expected =
    'v1=' +
    crypto
      .createHmac('sha256', Buffer.from(SECRET, 'hex'))
      .update(`${timestamp}.`)
      .update(rawBody)
      .digest('hex');

  // 3. Constant-time compare (equal-length buffers only).
  const got = Buffer.from(signature ?? '');
  const want = Buffer.from(expected);
  if (got.length !== want.length || !crypto.timingSafeEqual(got, want)) {
    return res.status(400).send('bad signature');
  }

  // 4. Parse and dedup on the stable event id.
  const event = JSON.parse(rawBody.toString('utf8'));
  if (seenEventId(eventId)) return res.status(200).send('duplicate ignored');
  rememberEventId(eventId);

  // 5. Acknowledge fast; process asynchronously.
  enqueue(event);
  return res.status(200).send('ok');
});

app.listen(8080);
```

### Laravel / PHP receiver

```php
<?php
// routes/web.php or a controller. Verify against the RAW request body.

use Illuminate\Http\Request;

Route::post('/mozia', function (Request $request) {
    $secret = env('MOZIA_WEBHOOK_SIGNING_SECRET'); // 64-hex value from create/rotate
    $replayWindow = 300;

    $rawBody   = $request->getContent(); // exact bytes — do NOT use $request->json()
    $timestamp = $request->header('Mozia-Webhook-Timestamp');
    $signature = $request->header('Mozia-Webhook-Signature'); // "v1=<hex>"
    $eventId   = $request->header('Mozia-Webhook-Event-Id');

    // 1. Replay window.
    if ($timestamp === null || abs(time() - (int) $timestamp) > $replayWindow) {
        return response('stale or missing timestamp', 400);
    }

    // 2. Recompute: key = hex2bin(secret), message = "{timestamp}.{rawBody}".
    $expected = 'v1=' . hash_hmac('sha256', $timestamp . '.' . $rawBody, hex2bin($secret));

    // 3. Constant-time compare.
    if (! is_string($signature) || ! hash_equals($expected, $signature)) {
        return response('bad signature', 400);
    }

    // 4. Parse and dedup on the stable event id.
    $event = json_decode($rawBody, true);
    if (alreadyProcessed($eventId)) {
        return response('duplicate ignored', 200);
    }
    rememberProcessed($eventId);

    // 5. Acknowledge fast; process out of band.
    dispatch(new ProcessWebhook($event));

    return response('ok', 200);
});
```

::: danger Verify the raw body, not a reparsed one
Both examples read the **raw request bytes** and never parse-then-reserialize before verifying.
Laravel's `$request->json()` and Express's `express.json()` build a new representation; signing
over that will not match Core's signature. Always capture the raw body first.
:::

## Receiver deduplication {#deduplication}

Delivery is [at-least-once](/webhooks/delivery#delivery-semantics): the same event can be
delivered more than once (for example, when Core retries after an ambiguous result). To process
each event exactly once **in your system**, deduplicate on `Mozia-Webhook-Event-Id` — the
stable envelope ULID.

- Record each processed event id durably (a unique column, a key in a store with a TTL longer
  than the retry horizon, etc.).
- On a repeat id, acknowledge with `2xx` and skip the work.
- Do **not** dedup on `Mozia-Webhook-Id` — that value is `<delivery id>.<attempt>` and changes
  on every attempt.

## Signing-secret rotation {#rotation}

Rotating issues a **new** signing secret and increments `secret_version`. The new secret is
returned **exactly once** ([rotate-secret](/api/webhooks#rotate-secret)):

```bash
curl -s -X POST https://core.example.com/api/apps/1/webhooks/10/rotate-secret \
  -H "X-Mozia-Api-Key: SERVER_KEY" -H 'Accept: application/json'
```

```json
{ "success": true, "data": {
  "signing_secret": "fedcba9876543210fedcba9876543210fedcba9876543210fedcba9876543210",
  "secret_version": 2 } }
```

Rotate when a secret may have leaked, or on a regular schedule. Because Core signs each request
with the subscription's current secret, a safe rollover is:

1. Rotate to get the new secret, and store it alongside the old one in your receiver.
2. During verification, accept a request if it matches **either** the new or the old secret.
3. Once you have confirmed traffic is signed with the new secret, remove the old one.

Changing a subscription's `url` does **not** rotate the secret; only rotate-secret does.

## Next

- [Events and the envelope](/webhooks/events) — the body you verify
- [Delivery and retries](/webhooks/delivery) — why duplicates happen
- [Security](/webhooks/security) — destination and transport protections
