# Webhooks

Webhooks let Mozia Core notify your own server over HTTPS whenever a record changes. You
register a subscription against an app, choose which record events you care about, and Core
delivers a signed JSON request to your endpoint for each matching change — so your systems
react to data changes without polling the API.

::: warning Upcoming in Core 1.4.0 — not in the current release
Webhooks are an **upcoming** capability targeted for **Core 1.4.0**, which is **unreleased**.
The current public release is **Core 1.3.0**, and in Core 1.3.0 Core sends **no** outbound
webhooks ([Not included](/guide/not-included#outbound-webhooks)). Everything in this section
documents the frozen Core 1.4.0 contract so integrators can build against it, but you cannot
run it on a published release yet. Nothing here is a dated promise, and the shapes may still
change before release. Do not treat webhooks as production-stable.
:::

## What webhooks are for

A webhook subscription turns a record mutation inside an app into an outbound HTTP request to
a URL you control. Typical uses:

- **Sync to another system** — mirror new or changed records into a search index, a data
  warehouse, a CRM, or a cache.
- **Trigger a workflow** — kick off an email, a billing action, or a downstream job when a
  record is created, updated, or deleted.
- **Fan out to your own services** — let an internal service react to data changes without
  giving it an API key or having it poll Core.
- **Audit and observability** — stream record changes into your own logging or analytics
  pipeline.

Core delivers the event; your receiver decides what to do with it. Core never runs your code
(that is still out of scope — see [Cloud Code](/guide/not-included#cloud-code-functions-and-hooks)).

## What is emitted (initial scope)

Core 1.4.0 emits exactly three event types, all for record mutations:

| Event | Emitted when |
| --- | --- |
| `record.created` | A record is created |
| `record.updated` | A record is updated |
| `record.deleted` | A record is deleted |

There are no auth, file, collection, or other event families in this scope. See
[Events and the envelope](/webhooks/events) for the full list and the signed payload shape.

## How it fits together

```mermaid
flowchart LR
  A[Record created / updated / deleted] --> B[(Mozia Core)]
  B -->|enqueue one delivery per matching subscription| Q[Delivery queue]
  Q -->|HTTPS POST, HMAC-signed| R1[Your receiver]
  Q -->|HTTPS POST, HMAC-signed| R2[Another subscription]
  R1 -->|2xx accepted| B
  R1 -->|5xx / timeout| Q
```

- **Subscriptions** are managed through a **privileged server API-key** surface (or a
  dashboard session), the same boundary as other server-key management APIs — never from a
  client app. See the [REST API reference](/api/webhooks).
- **Each matching event** produces one delivery per subscription, enqueued for an
  asynchronous worker to send. Delivery is **at-least-once**; there is **no** exactly-once
  delivery and **no** ordering guarantee ([Delivery and retries](/webhooks/delivery)).
- **Every request is signed** with an HMAC-SHA256 signature over the exact raw body, so your
  receiver can verify it came from Core ([Signatures](/webhooks/signatures)).
- **Destinations are locked down**: HTTPS only, port 443, public addresses only, with
  SSRF protections ([Security](/webhooks/security)).

## The server/client boundary

Managing webhook subscriptions is a **server-side** operation. It requires a server API key
holding the `webhooks.read` / `webhooks.manage` capabilities, or a dashboard session with the
matching app abilities. A public app key or an app-user session holds neither capability and
never reaches these routes.

The legacy `webhook_key` key type is unrelated to this feature and still authorizes nothing
([Keys](/api/keys)); webhook management is gated by the `webhooks.*` capabilities instead.

## Where to go next

- [Getting started](/webhooks/getting-started) — create your first subscription and receive an event
- [Subscriptions](/webhooks/subscriptions) — fields, lifecycle, enable/disable, collection scoping
- [Events and the envelope](/webhooks/events) — event types and the signed payload
- [REST API reference](/api/webhooks) — every operation, request/response, and error codes
- [Signatures](/webhooks/signatures) — verify the HMAC, rotate secrets, deduplicate
- [Delivery and retries](/webhooks/delivery) — states, backoff, history, recovery
- [Security](/webhooks/security) — SSRF policy, HTTPS-only, privacy
- [Operations](/webhooks/operations) — configuration, retention, upgrade and rollback
- SDK and tooling: [JavaScript server SDK](/webhooks/sdk-javascript) · [CLI](/webhooks/cli) · [Dashboard](/webhooks/dashboard)
- [Troubleshooting](/webhooks/troubleshooting)
