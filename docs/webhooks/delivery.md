# Delivery, retries, and history

:::warning Webhooks are BETA in Core 1.4.0
Webhooks ship in **Core 1.4.0** as **BETA**: Core sends no outbound webhooks until an operator creates a subscription, and delivery is **at-least-once** — a receiver may see a duplicate and ordering is not guaranteed; an HTTP 2xx means the endpoint accepted the request, not that it finished processing it. See the [Webhooks overview](/webhooks/).
:::

When a record changes, Core builds one event and enqueues one delivery per matching
subscription. A worker sends each delivery over HTTPS and records the outcome. This page
describes the states, the retry behavior, and how to read delivery history.

## Delivery states

| Status | Meaning | Terminal? |
| --- | --- | --- |
| `queued` | Persisted and waiting for a worker | No (dispatchable) |
| `processing` | A send attempt is in flight | No |
| `delivered` | The receiver returned a `2xx` | **Yes** |
| `retry_pending` | A retryable failure; will retry at `next_attempt_at` | No (dispatchable) |
| `failed` | Permanent failure, or retries exhausted | **Yes** |
| `cancelled` | Delivery cancelled | **Yes** |

**Terminal** states are `delivered`, `failed`, and `cancelled`. **Dispatchable** states are
`queued` and `retry_pending`.

## How a response is classified

Core inspects each attempt's result and classifies it:

| Result | Classification | Effect |
| --- | --- | --- |
| `2xx` | Delivered | Terminal: `delivered` |
| `429` or `5xx`, or a transport/timeout/connection error | Retryable | Schedules a retry (honors a receiver `Retry-After`, capped) |
| Any other `4xx` | Permanent | Terminal: `failed`, no retry |

A `429` with a `Retry-After` header is respected, capped at the operator's
[`max_retry_after`](/webhooks/operations#configuration).

::: tip 2xx means accepted, not processed
A `2xx` tells Core your endpoint **accepted** the request. It does not prove your system
finished processing the event. Acknowledge quickly, then do the downstream work out of band,
and rely on your own [deduplication](/webhooks/signatures#deduplication) to keep that work
idempotent.
:::

## Retry and backoff

A retryable attempt is rescheduled with exponential backoff and jitter:

- `base = min(max_backoff, base_backoff × 2^attempt)` — defaults: `base_backoff` 15s,
  `max_backoff` 3600s.
- `delay = base + random(0, base / 2)` — the jitter spreads retries out.
- Attempts are bounded by `max_attempts` (default **8**). After they are exhausted the
  delivery becomes `failed`.

These bounds are operator-configurable ([Operations → configuration](/webhooks/operations#configuration)).

```mermaid
stateDiagram-v2
  [*] --> queued
  queued --> processing
  processing --> delivered: 2xx
  processing --> failed: other 4xx (permanent)
  processing --> retry_pending: 429 / 5xx / transport error
  retry_pending --> processing: next_attempt_at reached
  processing --> failed: max_attempts exhausted
  delivered --> [*]
  failed --> [*]
  cancelled --> [*]
```

## Delivery semantics {#delivery-semantics}

- **At-least-once.** Core retries ambiguous and transient failures, so a receiver may see the
  same event **more than once**. There is **no exactly-once** delivery.
- **No ordering guarantee.** Events are not guaranteed to arrive in the order they occurred.
  Use `occurred_at` and your own state if ordering matters to you.
- **One delivery per event per subscription.** Core's fan-out is idempotent on
  `(event id, subscription id)`, so a single event produces a single delivery to each
  subscription — which is then retried as a unit until terminal.

Design your receiver to be safe under duplicates and reordering: verify the signature,
deduplicate on [`Mozia-Webhook-Event-Id`](/webhooks/signatures#deduplication), and make
processing idempotent.

## Delivery history

Each subscription keeps a history of its deliveries, which you can list and inspect
([REST reference](/api/webhooks#list-deliveries)):

```bash
# List deliveries for a subscription
curl -s "https://core.example.com/api/apps/1/webhooks/10/deliveries?limit=25&skip=0" \
  -H "X-Mozia-Api-Key: SERVER_KEY" -H 'Accept: application/json'

# Inspect one delivery
curl -s https://core.example.com/api/apps/1/webhooks/10/deliveries/9981 \
  -H "X-Mozia-Api-Key: SERVER_KEY" -H 'Accept: application/json'
```

A delivery object records the outcome of its attempts:

```json
{ "id": 9981, "event_id": "01JEXAMPLE0ULID0VALUE0HERE", "subscription_id": 10,
  "status": "failed", "attempts": 8,
  "last_status_code": 500, "last_error_code": "server_error",
  "response_summary": "Internal Server Error",
  "next_attempt_at": null, "last_attempt_at": "2026-12-09T13:20:00.000000Z",
  "delivered_at": null, "created_at": "2026-12-09T12:34:56.000000Z" }
```

`response_summary` is a bounded excerpt of the receiver's response (capped by
[`max_response_bytes`](/webhooks/operations#configuration)), useful for diagnosing failures.

History is pruned on a [retention](/webhooks/operations#retention) schedule.

## Recovery: retrying a failed delivery

A delivery that is **terminal and not delivered** (`failed` or `cancelled`) can be retried
manually ([REST reference](/api/webhooks#retry-a-delivery)):

```bash
curl -s -X POST https://core.example.com/api/apps/1/webhooks/10/deliveries/9981/retry \
  -H "X-Mozia-Api-Key: SERVER_KEY" -H 'Accept: application/json'
```

- A `delivered` or in-flight (`queued` / `processing` / `retry_pending`) delivery is **not**
  retryable and returns `409 CONFLICT`:
  `"Only a failed delivery can be retried; a delivered or in-flight delivery cannot."`
- Fix the receiver first (for example, a bug that returned `500`), then retry.
- For a brand-new end-to-end check without real data, send a
  [test delivery](/api/webhooks#test-a-subscription) instead.

## Next

- [Signatures](/webhooks/signatures) — verify and deduplicate
- [Operations](/webhooks/operations) — backoff, retention, and worker requirements
- [Troubleshooting](/webhooks/troubleshooting)
