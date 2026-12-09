# API — Webhooks

::: warning Upcoming in Core 1.4.0 — not in the current release
Every path, field, and code below is drawn from the **frozen, unreleased** Core 1.4.0 webhooks
contract. The current public release is **Core 1.3.0**, which exposes none of these routes and
sends no outbound webhooks ([Not included](/guide/not-included#outbound-webhooks)). Build
against this, but do not treat it as available on a published release.
:::

Webhook management is a **privileged server-key** surface — the same entry point as other
server-key management APIs. All routes are under `/api/apps/{app}/webhooks`.

## Authorization and capabilities {#authorization}

Two principal types can reach these routes, and each is checked independently:

| Principal | How it is authorized |
| --- | --- |
| **Server API key** | Gated by the capability registry **before** the method runs: `webhooks.read` for `GET`, `webhooks.manage` for `POST` / `PATCH` / `DELETE`. |
| **Dashboard session** | Passes the key middleware on app membership, then is re-gated in the controller by the App policy abilities `viewWebhooks` (reads) and `manageWebhooks` (writes). |

A public app key or an app-user session holds neither capability and **never reaches these
routes**. The dashboard check reads the request's `principal` attribute (not an app context),
which closes the historical push authorization gap.

| Outcome | Status | Body |
| --- | --- | --- |
| Capability / ability denied | `403` | `{ "success": false, "message": ..., "code": "FORBIDDEN" }` |
| Id belongs to another app | `404` | Never leaks whether the id exists |

## Response envelopes {#envelopes}

All responses use Core's shared envelopes:

| Kind | Shape |
| --- | --- |
| success | `{ "success": true, "data": <obj>, "meta"?: <obj> }` |
| resource | `{ "success": true, "data": <obj> }` |
| paginated | `{ "success": true, "data": [<obj>...], "meta": { "limit": int, "skip": int, "total": int } }` |
| deleted | `{ "success": true, "message": <str> }` |
| error | `{ "success": false, "message": <str>, "code": <str>, "errors"?: <obj> }` |

**Error `code` map:** `400 BAD_REQUEST` · `401 UNAUTHENTICATED` · `403 FORBIDDEN` ·
`404 NOT_FOUND` · `409 CONFLICT` · `413 PAYLOAD_TOO_LARGE` · `422 VALIDATION_ERROR` ·
`500 SERVER_ERROR` · `503 SERVICE_UNAVAILABLE`. See [Errors](/api/errors).

**Pagination (list endpoints):** `limit` (default 25, clamped to 1–100) and `skip`
(default 0, minimum 0).

## Operations at a glance

| # | Method | Path (under `/api`) | Capability | Dashboard ability |
| --- | --- | --- | --- | --- |
| 1 | `GET` | `/apps/{app}/webhooks` | `webhooks.read` | `viewWebhooks` |
| 2 | `POST` | `/apps/{app}/webhooks` | `webhooks.manage` | `manageWebhooks` |
| 3 | `GET` | `/apps/{app}/webhooks/{webhook}` | `webhooks.read` | `viewWebhooks` |
| 4 | `PATCH` | `/apps/{app}/webhooks/{webhook}` | `webhooks.manage` | `manageWebhooks` |
| 5 | `POST` | `/apps/{app}/webhooks/{webhook}/enable` | `webhooks.manage` | `manageWebhooks` |
| 6 | `POST` | `/apps/{app}/webhooks/{webhook}/disable` | `webhooks.manage` | `manageWebhooks` |
| 7 | `POST` | `/apps/{app}/webhooks/{webhook}/rotate-secret` | `webhooks.manage` | `manageWebhooks` |
| 8 | `DELETE` | `/apps/{app}/webhooks/{webhook}` | `webhooks.manage` | `manageWebhooks` |
| 9 | `GET` | `/apps/{app}/webhooks/{webhook}/deliveries` | `webhooks.read` | `viewWebhooks` |
| 10 | `GET` | `/apps/{app}/webhooks/{webhook}/deliveries/{delivery}` | `webhooks.read` | `viewWebhooks` |
| 11 | `POST` | `/apps/{app}/webhooks/{webhook}/deliveries/{delivery}/retry` | `webhooks.manage` | `manageWebhooks` |
| 12 | `POST` | `/apps/{app}/webhooks/{webhook}/test` | `webhooks.manage` | `manageWebhooks` |

Enable and disable (5, 6) are also expressible as `PATCH { "enabled": bool }` on route 4.

## The subscription object

Returned by show, update, enable, disable, and each item in the list. The signing secret is
never present.

```json
{ "id": 10, "name": "Orders sync", "url": "https://hooks.example.com/mozia",
  "events": ["record.created", "record.updated", "record.deleted"],
  "collection_id": null, "enabled": true, "secret_version": 1,
  "created_at": "2026-12-09T12:00:00.000000Z", "updated_at": "2026-12-09T12:00:00.000000Z" }
```

## The delivery object

Returned by the delivery list/show, retry, and test.

```json
{ "id": 9981, "event_id": "01JEXAMPLE0ULID0VALUE0HERE", "subscription_id": 10,
  "status": "delivered", "attempts": 1,
  "last_status_code": 200, "last_error_code": null, "response_summary": "OK",
  "next_attempt_at": null, "last_attempt_at": "2026-12-09T12:34:57.000000Z",
  "delivered_at": "2026-12-09T12:34:57.000000Z", "created_at": "2026-12-09T12:34:56.000000Z" }
```

`status` is one of `queued`, `processing`, `delivered`, `retry_pending`, `failed`,
`cancelled`. See [Delivery and retries](/webhooks/delivery).

---

## 1. List subscriptions {#list-subscriptions}

```bash
curl -s "https://core.example.com/api/apps/1/webhooks?limit=25&skip=0" \
  -H "X-Mozia-Api-Key: SERVER_KEY" -H 'Accept: application/json'
```

Returns a paginated list of subscription objects:

```json
{ "success": true,
  "data": [ { "id": 10, "name": "Orders sync", "url": "https://hooks.example.com/mozia",
    "events": ["record.created"], "collection_id": null, "enabled": true,
    "secret_version": 1, "created_at": "2026-12-09T12:00:00.000000Z",
    "updated_at": "2026-12-09T12:00:00.000000Z" } ],
  "meta": { "limit": 25, "skip": 0, "total": 1 } }
```

## 2. Create a subscription {#create-a-subscription}

```bash
curl -s -X POST https://core.example.com/api/apps/1/webhooks \
  -H "X-Mozia-Api-Key: SERVER_KEY" \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"name":"Orders sync",
       "url":"https://hooks.example.com/mozia",
       "events":["record.created","record.updated","record.deleted"],
       "collection_id":7}'
```

| Field | Required | Rules |
| --- | --- | --- |
| `url` | **yes** | String ≤ 2048, valid URL, **must start with `https://`**, must pass the SSRF destination policy |
| `events` | **yes** | Array, at least one, each a supported event type |
| `name` | no | String ≤ 255, nullable |
| `collection_id` | no | Integer; must belong to `{app}` if present |

**`201`** — the signing secret is revealed **exactly once**:

```json
{ "success": true, "data": {
  "subscription": { "id": 10, "name": "Orders sync", "url": "https://hooks.example.com/mozia",
    "events": ["record.created", "record.updated", "record.deleted"],
    "collection_id": 7, "enabled": true, "secret_version": 1,
    "created_at": "2026-12-09T12:00:00.000000Z", "updated_at": "2026-12-09T12:00:00.000000Z" },
  "signing_secret": "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"
} }
```

> The `signing_secret` above is an obvious placeholder, not a real secret. Store the real
> value from your own response immediately — it is shown only here and at rotate.

| Error | When |
| --- | --- |
| `422` `VALIDATION_ERROR` | Missing/invalid `url`, non-HTTPS URL, empty `events`, unknown event type, or `collection_id` not in the app |
| `422` | SSRF policy rejects the destination: `"The webhook URL is not an allowed destination."` |

## 3. Show a subscription {#show-a-subscription}

```bash
curl -s https://core.example.com/api/apps/1/webhooks/10 \
  -H "X-Mozia-Api-Key: SERVER_KEY" -H 'Accept: application/json'
```

Returns one subscription object (no secret). A subscription that belongs to another app
returns `404`.

## 4. Update a subscription {#update-a-subscription}

A partial update — send only the fields to change.

```bash
curl -s -X PATCH https://core.example.com/api/apps/1/webhooks/10 \
  -H "X-Mozia-Api-Key: SERVER_KEY" \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"events":["record.created","record.updated"],"enabled":true}'
```

| Field | Rules |
| --- | --- |
| `name` | String ≤ 255, nullable |
| `url` | HTTPS + public, ≤ 2048 — changing it keeps the same signing secret |
| `events` | Array, at least one supported type |
| `collection_id` | Integer in the app, or null |
| `enabled` | Boolean |

There is **no** `signing_secret` field — the secret is never set or changed here (use
rotate-secret). Returns the updated subscription object.

## 5. Enable a subscription {#enable-a-subscription}

```bash
curl -s -X POST https://core.example.com/api/apps/1/webhooks/10/enable \
  -H "X-Mozia-Api-Key: SERVER_KEY" -H 'Accept: application/json'
```

No body. Returns the subscription object with `enabled: true`. Equivalent to
`PATCH { "enabled": true }`.

## 6. Disable a subscription {#disable-a-subscription}

```bash
curl -s -X POST https://core.example.com/api/apps/1/webhooks/10/disable \
  -H "X-Mozia-Api-Key: SERVER_KEY" -H 'Accept: application/json'
```

No body. Returns the subscription object with `enabled: false`. A disabled subscription
receives no deliveries.

## 7. Rotate the signing secret {#rotate-secret}

```bash
curl -s -X POST https://core.example.com/api/apps/1/webhooks/10/rotate-secret \
  -H "X-Mozia-Api-Key: SERVER_KEY" -H 'Accept: application/json'
```

No body. **`200`** — the new secret is revealed **exactly once** and `secret_version`
increments by 1:

```json
{ "success": true, "data": {
  "signing_secret": "fedcba9876543210fedcba9876543210fedcba9876543210fedcba9876543210",
  "secret_version": 2
} }
```

See [signing-secret rotation](/webhooks/signatures#rotation) for a safe rollover procedure.

## 8. Delete a subscription {#delete-a-subscription}

```bash
curl -s -X DELETE https://core.example.com/api/apps/1/webhooks/10 \
  -H "X-Mozia-Api-Key: SERVER_KEY" -H 'Accept: application/json'
```

**`200`** (soft delete):

```json
{ "success": true, "message": "Webhook subscription deleted." }
```

## 9. List deliveries {#list-deliveries}

```bash
curl -s "https://core.example.com/api/apps/1/webhooks/10/deliveries?limit=25&skip=0" \
  -H "X-Mozia-Api-Key: SERVER_KEY" -H 'Accept: application/json'
```

Returns a paginated list of delivery objects for the subscription.

## 10. Show a delivery {#show-a-delivery}

```bash
curl -s https://core.example.com/api/apps/1/webhooks/10/deliveries/9981 \
  -H "X-Mozia-Api-Key: SERVER_KEY" -H 'Accept: application/json'
```

Returns one delivery object. A delivery id outside this app/subscription returns `404`.

## 11. Retry a delivery {#retry-a-delivery}

```bash
curl -s -X POST https://core.example.com/api/apps/1/webhooks/10/deliveries/9981/retry \
  -H "X-Mozia-Api-Key: SERVER_KEY" -H 'Accept: application/json'
```

No body. A delivery is retryable only when it is **terminal and not delivered** — that is,
`failed` or `cancelled`.

| Outcome | Status | Body |
| --- | --- | --- |
| Retried | `200` | The re-enqueued delivery object |
| Not retryable | `409` `CONFLICT` | `"Only a failed delivery can be retried; a delivered or in-flight delivery cannot."` |

## 12. Send a test delivery {#test-a-subscription}

```bash
curl -s -X POST https://core.example.com/api/apps/1/webhooks/10/test \
  -H "X-Mozia-Api-Key: SERVER_KEY" -H 'Accept: application/json'
```

No body. **`202`** — enqueues a synthetic, SSRF-checked, signed delivery and returns it:

```json
{ "success": true, "data": {
  "delivery": { "id": 9990, "event_id": "01JEXAMPLE0TEST0ULID0VALUE", "subscription_id": 10,
    "status": "queued", "attempts": 0, "last_status_code": null, "last_error_code": null,
    "response_summary": null, "next_attempt_at": null, "last_attempt_at": null,
    "delivered_at": null, "created_at": "2026-12-09T13:00:00.000000Z" } } }
```

The test delivery is signed and destination-checked exactly like a real one, so it is a safe
end-to-end check of your receiver.

## Related

- [Webhooks overview](/webhooks/) · [Subscriptions](/webhooks/subscriptions) ·
  [Events](/webhooks/events)
- [Signatures](/webhooks/signatures) · [Delivery and retries](/webhooks/delivery) ·
  [Security](/webhooks/security)
- [Errors](/api/errors) · [Keys](/api/keys)
