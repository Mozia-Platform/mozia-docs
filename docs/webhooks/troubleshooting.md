# Webhooks — Troubleshooting

:::warning Webhooks are BETA in Core 1.4.0
Webhooks ship in **Core 1.4.0** as **BETA**: Core sends no outbound webhooks until an operator creates a subscription, and delivery is **at-least-once** — a receiver may see a duplicate and ordering is not guaranteed; an HTTP 2xx means the endpoint accepted the request, not that it finished processing it. See the [Webhooks overview](/webhooks/).
:::

Symptoms, likely causes, and fixes. For the exact codes, see the
[REST API reference](/api/webhooks) and [Errors](/api/errors).

## Creating a subscription fails

**`422 VALIDATION_ERROR` — `"The webhook URL is not an allowed destination."`**
The URL did not pass the SSRF destination policy. Check that it is `https://`, on port 443, and
resolves to a **public** address. Private, loopback, and link-local destinations are rejected
unless an operator has explicitly allowed them ([Security](/webhooks/security)).

**`422` on `url`**
The URL is missing, malformed, over 2048 characters, or not HTTPS. Core requires `https://`.

**`422` on `events`**
The array is empty or contains an unsupported value. The only valid events are
`record.created`, `record.updated`, and `record.deleted` ([Events](/webhooks/events)).

**`422` on `collection_id`**
The collection does not belong to this app. Use a collection id from the same app, or omit it
for app-wide delivery.

## Requests are rejected before any method runs

**`403 FORBIDDEN`**
The caller lacks the capability or ability. A server key needs `webhooks.read` (reads) or
`webhooks.manage` (writes); a dashboard session needs `viewWebhooks` / `manageWebhooks`
([Authorization](/api/webhooks#authorization)).

**`401 UNAUTHENTICATED`**
No valid server key or dashboard session was presented. A public app key or an app-user session
never reaches these routes.

**`404 NOT_FOUND`**
The subscription or delivery id belongs to another app (or does not exist). Core returns `404`
rather than revealing whether the id exists elsewhere.

## No deliveries are arriving

- **Is the subscription enabled?** A disabled subscription receives nothing — enable it
  ([Subscriptions](/webhooks/subscriptions#enabling-and-disabling)).
- **Are workers and the scheduler running?** Deliveries are asynchronous. Without persistent
  queue workers and the dispatch schedule, nothing is sent
  ([Operations](/webhooks/operations#worker-and-scheduler-requirements)).
- **Is the feature enabled?** If `available` is off (`MOZIA_WEBHOOKS_AVAILABLE`), dispatch does
  not run.
- **Is the event in scope?** Only record events are emitted, and a collection-scoped
  subscription only receives that collection's events.
- **Send a test delivery** to isolate the receiver from the event path
  ([test](/api/webhooks#test-a-subscription)).

## Signature verification fails

- **Verify the raw body.** The most common cause is parsing then re-serializing the body before
  verifying. Sign over the exact bytes you received
  ([Signatures](/webhooks/signatures)).
- **Use the hex-decoded secret as the key.** The HMAC key is `hex2bin(secret)` (32 raw bytes),
  not the 64-character hex string.
- **Sign `"{timestamp}.{rawBody}"`.** Concatenate the `Mozia-Webhook-Timestamp` header, a `.`,
  then the raw body.
- **Check the clock.** If your server's time is off by more than the replay window
  (default 300s), valid requests look stale. Sync NTP, or review `replay_window_seconds`
  ([Operations](/webhooks/operations#configuration)).
- **Did you just rotate?** During a rotation, verify against **both** the old and new secret
  until traffic is fully on the new one ([rotation](/webhooks/signatures#rotation)).

## Deliveries fail or retry repeatedly

- **`5xx` / `429` / timeouts** are retried with backoff up to `max_attempts` (default 8), then
  the delivery becomes `failed` ([Delivery](/webhooks/delivery)).
- **Other `4xx`** are treated as permanent — Core marks the delivery `failed` and does not
  retry. Fix the receiver, then retry manually.
- **Slow receiver.** If you do heavy work before responding, you may exceed the request timeout.
  Acknowledge with `2xx` first, then process out of band.
- **Inspect `last_status_code`, `last_error_code`, and `response_summary`** on the delivery to
  see what your endpoint returned.

## Duplicate events

Delivery is at-least-once, so duplicates are expected under retries. Deduplicate on
`Mozia-Webhook-Event-Id` (the envelope ULID) and make processing idempotent
([Deduplication](/webhooks/signatures#deduplication)). There is no exactly-once delivery and no
ordering guarantee.

## Retry returns `409`

`409 CONFLICT` means the delivery is not retryable — only a `failed` or `cancelled` delivery can
be retried; a `delivered` or in-flight one cannot
([retry](/api/webhooks#retry-a-delivery)).

## Related

- [REST API reference](/api/webhooks) · [Errors](/api/errors)
- [Delivery and retries](/webhooks/delivery) · [Signatures](/webhooks/signatures) ·
  [Operations](/webhooks/operations)
