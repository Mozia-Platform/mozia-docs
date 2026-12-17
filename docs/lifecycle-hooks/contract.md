# The hook request/response contract

:::warning Lifecycle Hooks are BETA in Core 1.5.0
Lifecycle Hooks ship in **Core 1.5.0** as **BETA**: the feature is inert until an operator
creates an **active** hook, a **before** hook that cannot be satisfied **fails the write closed**,
and **after** hooks are delivered **at-least-once** — deduplicate on `Mozia-Hook-Correlation-Id`.
See the [Lifecycle Hooks overview](/lifecycle-hooks/).
:::

Every lifecycle-hook request is an HTTPS `POST` to your URL, signed with HMAC-SHA256 so your
receiver can confirm it came from Core and was not tampered with. Verification is mandatory: an
endpoint that does not verify the signature will accept forged requests. The signing scheme is
the **same v1 scheme as [webhooks](/webhooks/signatures)** — if you already verify webhooks, you
verify lifecycle hooks the same way, with the `Mozia-Hook-*` header names.

## Request headers {#headers}

| Header | Example | Purpose |
| --- | --- | --- |
| `Content-Type` | `application/json` | Body media type |
| `Mozia-Hook-Id` | `10` | The hook id |
| `Mozia-Hook-Event` | `beforeCreate` | The event firing |
| `Mozia-Hook-Phase` | `before` | `before` or `after` |
| `Mozia-Hook-Correlation-Id` | `3f1c…-uuid` | Ties the before/after of one write together — **deduplicate on this** |
| `Mozia-Hook-Depth` | `0` | Recursion depth; echo it on any API call your receiver makes |
| `Mozia-Hook-Timestamp` | `1765286096` | Unix seconds, part of the signed material |
| `Mozia-Hook-Signature` | `v1=<hex>` | HMAC-SHA256 over `{timestamp}.{rawBody}` |

## The signature format

```
Mozia-Hook-Signature: v1=<hex>

hex = hmac_sha256( key = hex2bin(secret), message = "{timestamp}.{rawBody}" )
```

Three things are essential and easy to get wrong — they are identical to the webhooks scheme:

1. **The key is the hex-decoded secret.** The signing secret is 64 lowercase hex characters; the
   HMAC key is its 32 raw bytes (`hex2bin(secret)`), **not** the hex string itself.
2. **The signed message is `"{timestamp}.{rawBody}"`** — the `Mozia-Hook-Timestamp` header value,
   a literal `.`, then the exact raw request body.
3. **`rawBody` is the exact bytes received.** Do **not** parse the JSON and re-serialize it
   before verifying — any reformatting changes the bytes and breaks the signature. Capture the
   raw body and verify that.

## The request body

The body is a single JSON object describing the write:

```json
{
  "app": 1,
  "collection": 7,
  "event": "beforeUpdate",
  "phase": "before",
  "record": { "id": 4321, "data": { } },
  "proposed_data": { },
  "actor": { },
  "correlation_id": "3f1c0b7e-0000-4a2b-9c1d-000000000000",
  "timestamp": "2026-12-17T12:34:56.123456Z"
}
```

| Field | Type | Notes |
| --- | --- | --- |
| `app` | int | The app the write belongs to |
| `collection` | int | The collection the write targets |
| `event` | string | One of the eight [events](/lifecycle-hooks/events) |
| `phase` | string | `before` or `after` |
| `record` | object \| null | The current record `{ id, data, … }`; `null` for a create's before phase |
| `proposed_data` | object | Present on before hooks: the payload about to be written |
| `actor` | object | Who initiated the write, where available |
| `correlation_id` | string (UUID) | Stable across every hook of this write |
| `timestamp` | string | UTC, microsecond precision, `Z`-suffixed; also the signed timestamp |

On a **create** before hook there is no existing record, so `record` is `null` and
`proposed_data` holds the new payload. On an **update** before hook, `record` is the current
stored record and `proposed_data` is the change. On a **delete** before hook, `record` is the
record about to be deleted. After hooks describe the committed result.

## The response you return

### Before hooks — return a decision (HTTP 200)

A before hook's receiver must return **HTTP 200** with a JSON decision. The body is bounded by
[`before.max_response_bytes`](/lifecycle-hooks/operations#configuration) (default 65536):

```json
{ "decision": "allow" | "reject", "reason"?: "<surfaced to the caller on reject>", "data"?: { } }
```

- `allow` with no `data` → the write proceeds unchanged.
- `allow` with `data`, when the hook has `transform_allowed` → the write payload is replaced by
  `data` and re-validated.
- `allow` with `data`, when the hook lacks `transform_allowed` → `data` is ignored.
- `reject` → the write fails `422 LIFECYCLE_HOOK_REJECTED` with your `reason`.

Anything other than a well-formed HTTP 200 decision — a non-200 status, a connection error, a
timeout, an unparseable body, or an oversized body — is **fail-closed**: the write fails
`422 LIFECYCLE_HOOK_UNAVAILABLE` ([semantics](/lifecycle-hooks/semantics#before-hooks-fail-closed)).

### After hooks — acknowledge with 2xx

An after hook's receiver returns any **2xx** to accept the request. A non-2xx, a timeout, or a
transport error schedules a retry with bounded backoff up to
[`after.max_attempts`](/lifecycle-hooks/operations#configuration). The response body is not used
beyond its status; return quickly and process out of band.

## Verifying a before-hook request

The steps, in order:

1. Read `Mozia-Hook-Timestamp` and reject the request if it is missing or outside your replay
   window (300 seconds is a sensible default).
2. Recompute `v1=hmac_sha256(hex2bin(secret), "{timestamp}.{rawBody}")` over the **raw** body.
3. Compare to the `Mozia-Hook-Signature` header with a **constant-time** comparison.
4. Only after the signature verifies, parse the body and make the decision.
5. Return HTTP 200 with the decision (before) or a `2xx` (after).

### Laravel / PHP receiver

```php
<?php
// routes/web.php or a controller. Verify against the RAW request body.

use Illuminate\Http\Request;

Route::post('/mozia/validate', function (Request $request) {
    $secret = env('MOZIA_HOOK_SIGNING_SECRET'); // 64-hex value from create/rotate
    $replayWindow = 300;

    $rawBody   = $request->getContent(); // exact bytes — do NOT use $request->json()
    $timestamp = $request->header('Mozia-Hook-Timestamp');
    $signature = $request->header('Mozia-Hook-Signature'); // "v1=<hex>"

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

    // 4. Parse and decide.
    $event = json_decode($rawBody, true);
    if (empty($event['proposed_data']['customer_id'])) {
        return response()->json(['decision' => 'reject', 'reason' => 'customer_id is required']);
    }

    // 5. Allow, optionally returning a transform (applied only if the hook has transform_allowed).
    return response()->json(['decision' => 'allow']);
});
```

::: danger Verify the raw body, not a reparsed one
Both the PHP example here and the Node.js example in
[Getting started](/lifecycle-hooks/getting-started#2-stand-up-a-receiver-that-verifies-the-signature)
read the **raw request bytes** and never parse-then-reserialize before verifying. Laravel's
`$request->json()` and Express's `express.json()` build a new representation; signing over that
will not match Core's signature. Always capture the raw body first.
:::

## Receiver deduplication {#deduplication}

After-hook delivery is [at-least-once](/lifecycle-hooks/semantics#at-least-once-delivery): the
same after hook can arrive more than once (for example, when Core retries after an ambiguous
result). To process each one exactly once **in your system**, deduplicate on
`Mozia-Hook-Correlation-Id` — it is stable across retries of the same write's after hook.

- Record each processed correlation id durably (a unique column, or a store with a TTL longer
  than the retry horizon).
- On a repeat, acknowledge with `2xx` and skip the work.
- Before hooks are synchronous and not retried, so dedup matters for **after** hooks.

## Signing-secret rotation {#rotation}

Rotating issues a **new** signing secret; the new secret is returned **exactly once**
([rotate-secret](/api/lifecycle-hooks#rotate-secret)):

```bash
curl -s -X POST https://core.example.com/api/apps/1/lifecycle-hooks/10/rotate-secret \
  -H "X-Mozia-Api-Key: SERVER_KEY" -H 'Accept: application/json'
```

```json
{ "success": true, "data": {
  "signing_secret": "fedcba9876543210fedcba9876543210fedcba9876543210fedcba9876543210" } }
```

Rotate when a secret may have leaked, or on a schedule. Because Core signs each request with the
hook's current secret, a safe rollover is:

1. Rotate to get the new secret, and store it alongside the old one in your receiver.
2. During verification, accept a request if it matches **either** the new or the old secret.
3. Once traffic is confirmed on the new secret, remove the old one.

Changing a hook's `url` does **not** rotate the secret; only rotate-secret does.

## Next

- [Before vs after semantics](/lifecycle-hooks/semantics) — the behaviour behind the decision
- [Security](/lifecycle-hooks/security) — destination and transport protections
- [REST API reference](/api/lifecycle-hooks) — the management operations
