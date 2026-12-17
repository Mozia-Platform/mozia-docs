# Events and the envelope

:::warning Webhooks are BETA in Core 1.4.0
Webhooks ship in **Core 1.4.0** as **BETA**: Core sends no outbound webhooks until an operator creates a subscription, and delivery is **at-least-once** — a receiver may see a duplicate and ordering is not guaranteed; an HTTP 2xx means the endpoint accepted the request, not that it finished processing it. See the [Webhooks overview](/webhooks/).
:::

This page describes exactly which events Core emits and the exact JSON it signs and sends.

## Supported event types

Core 1.4.0 emits three event types, all from the single record-mutation path:

| Event type | Emitted when |
| --- | --- |
| `record.created` | A record is created |
| `record.updated` | A record is updated |
| `record.deleted` | A record is deleted |

These are the **only** events in this scope. There are no auth, file, collection, or other
event families. A subscription's `events` array must contain at least one of these three
values.

## The event envelope

Every delivery's request body is a single JSON object — the envelope. This is the exact
material the signature is computed over ([Signatures](/webhooks/signatures)), so your receiver
must verify against these raw bytes before parsing.

```json
{
  "id": "01JEXAMPLE0ULID0VALUE0HERE",
  "type": "record.created",
  "schema_version": 1,
  "occurred_at": "2026-12-09T12:34:56.123456Z",
  "application_id": 1,
  "resource": { "type": "record", "id": 4321, "collection_id": 7 },
  "data": { }
}
```

| Field | Type | Notes |
| --- | --- | --- |
| `id` | string (ULID) | Stable event identifier — the idempotency key for receivers |
| `type` | string | `record.created`, `record.updated`, or `record.deleted` |
| `schema_version` | int | Envelope schema version; currently `1` |
| `occurred_at` | string | UTC timestamp, microsecond precision, `Z`-suffixed |
| `application_id` | int | The app the event belongs to |
| `resource` | object | `{ "type": "record", "id": <int>, "collection_id": <int?> }` |
| `data` | object | Event data payload |

The body is JSON-encoded with unescaped slashes and unescaped Unicode. Treat the raw bytes as
authoritative — do not reformat before verifying the signature.

### The event id is your idempotency key

`id` is a stable ULID that uniquely identifies the event for the pair
`(application_id, envelope id)`. It is also sent in the `Mozia-Webhook-Event-Id` header.
Deduplicate on it: because delivery is [at-least-once](/webhooks/delivery#delivery-semantics),
the same `id` can arrive more than once, and you should process it only the first time.

### `schema_version`

`schema_version` is `1` in this release. It lets your receiver branch safely if the envelope
schema evolves in a future release. Treat an unexpected, higher version defensively rather
than assuming field positions.

## Collection scoping

`resource.collection_id` identifies the collection the affected record belongs to. How it
behaves depends on the subscription:

- **App-wide subscription** (`collection_id` is `null` on the subscription): you receive
  record events across the app. `resource.collection_id` is present when the event is scoped
  to a collection.
- **Collection-scoped subscription** (`collection_id` set on the subscription): you receive
  only events for that collection, and the envelope's `resource.collection_id` matches it.

Set the subscription's `collection_id` to filter at the source rather than filtering in your
receiver. See [Subscriptions → collection scoping](/webhooks/subscriptions#collection-scoping).

## Delivery headers

Each request also carries the signing and identification headers described in
[Signatures](/webhooks/signatures#headers):

| Header | Example | Purpose |
| --- | --- | --- |
| `Content-Type` | `application/json` | Body media type |
| `User-Agent` | `Mozia-Webhooks/1.0` | Identifies the Core sender |
| `Mozia-Webhook-Id` | `9981.2` | `<delivery id>.<attempt>` — the per-attempt identifier |
| `Mozia-Webhook-Event-Id` | `01JEXAMPLE0ULID0VALUE0HERE` | The envelope ULID — dedup on this |
| `Mozia-Webhook-Timestamp` | `1765286096` | Unix seconds, signed into the signature |
| `Mozia-Webhook-Signature` | `v1=<hex>` | HMAC-SHA256 over `{timestamp}.{rawBody}` |

Dedup on `Mozia-Webhook-Event-Id` (the envelope id), **not** on `Mozia-Webhook-Id`, which
changes on every attempt.

## Next

- [Signatures](/webhooks/signatures) — verify the envelope and headers
- [Delivery and retries](/webhooks/delivery) — states, backoff, and semantics
- [REST API reference](/api/webhooks)
