# Webhook security and privacy

:::warning Webhooks are BETA in Core 1.4.0
Webhooks ship in **Core 1.4.0** as **BETA**: Core sends no outbound webhooks until an operator creates a subscription, and delivery is **at-least-once** — a receiver may see a duplicate and ordering is not guaranteed; an HTTP 2xx means the endpoint accepted the request, not that it finished processing it. See the [Webhooks overview](/webhooks/).
:::

Webhooks make Core send outbound HTTP requests to a URL you supply. That is a sensitive
capability — a careless implementation is a classic server-side request forgery (SSRF) vector.
Core locks it down by default.

## Network-security policy

By default, Core will only deliver to destinations that are:

- **HTTPS only** — the URL must start with `https://`. Plain HTTP is rejected at create/update
  (`422`).
- **Port 443 only** — the allowed-ports list is `[443]` by default.
- **Public addresses only** — private, loopback, link-local, and other non-public ranges are
  rejected. The default policy does not allow private destinations.

A URL that fails the destination policy is rejected when you create or update the subscription:

```
422 VALIDATION_ERROR
"The webhook URL is not an allowed destination."
```

## SSRF protections on the wire

Beyond validating the URL string, the delivery transport is hardened against DNS rebinding and
redirect-based SSRF:

- **Resolve-and-pin.** Core resolves the destination's A/AAAA records and pins the
  pre-validated resolved IP to the actual connection, so the host cannot resolve to one address
  at validation time and another at connection time.
- **Reject if any address is blocked.** If **any** resolved address is in a blocked range, the
  delivery is refused — defeating rebinding tricks that mix a public and a private answer.
- **No redirects, no proxy.** The transport does not follow redirects and does not route
  through a proxy, so a `3xx` to an internal address cannot be chased.
- **TLS verified.** Certificate verification is on; Core will not deliver to an endpoint it
  cannot authenticate over TLS.

## Operator escape hatches (not user-settable)

Some self-hosted setups need to deliver to an internal endpoint on a trusted network. Two
operator-only settings exist for that, and **only** an operator can set them — they are never
per-subscription or user-settable:

- `allow_private` — permit private destinations (default **off**).
- `allow_destinations` — an explicit operator allowlist of CIDRs/hosts.

See [Operations → configuration](/webhooks/operations#configuration). Enabling these widens the
SSRF surface; keep them off unless you specifically need internal delivery and understand the
risk.

## Authenticity: verify every request

The network policy protects Core; the **signature** protects your receiver. Core signs every
request with HMAC-SHA256 over the raw body. Your endpoint must verify it — otherwise anyone who
learns your URL can post forged events. See [Signatures](/webhooks/signatures) for the exact
protocol and verified receiver examples.

- Verify the `Mozia-Webhook-Signature` against the **raw** body.
- Enforce the replay window on `Mozia-Webhook-Timestamp`.
- Deduplicate on `Mozia-Webhook-Event-Id`.

## Protecting the signing secret

- The signing secret is revealed **exactly once**, at create and at rotate. Store it in a
  secret manager or environment variable, never in source control or a shared chat.
- Core stores it **encrypted at rest** and never returns it in any subscription read.
- Rotate it if it may have leaked ([rotation](/webhooks/signatures#rotation)).

## Privacy

- **The event payload leaves Core.** A delivery sends record data to the URL you configured.
  Only subscribe endpoints you control or trust, and scope subscriptions with
  [`collection_id`](/webhooks/subscriptions#collection-scoping) so a receiver gets only the
  collections it needs.
- **Response bodies are summarized, not stored whole.** Core keeps a bounded
  `response_summary` from your receiver (capped by
  [`max_response_bytes`](/webhooks/operations#configuration)) for diagnostics — keep secrets
  out of your webhook responses.
- **History is retained then pruned.** Delivery history is kept for a configurable window and
  then deleted ([retention](/webhooks/operations#retention)).
- **Management is server-side only.** Subscriptions are never visible to or manageable by app
  users; only a server key with `webhooks.*` capabilities or an authorized dashboard session
  can see or change them.

## Related

- [Signatures](/webhooks/signatures) · [Delivery and retries](/webhooks/delivery) ·
  [Operations](/webhooks/operations)
- [Platform security](/guide/security)
