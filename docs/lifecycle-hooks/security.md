# Lifecycle-hook security and privacy

:::warning Lifecycle Hooks are BETA in Core 1.5.0
Lifecycle Hooks ship in **Core 1.5.0** as **BETA**: the feature is inert until an operator
creates an **active** hook, a **before** hook that cannot be satisfied **fails the write closed**,
and **after** hooks are delivered **at-least-once** — deduplicate on `Mozia-Hook-Correlation-Id`.
See the [Lifecycle Hooks overview](/lifecycle-hooks/).
:::

Lifecycle Hooks make Core send outbound HTTP requests to a URL you supply, and a **before** hook
can gate a write on the answer. That is a sensitive capability — a careless implementation is a
classic server-side request forgery (SSRF) vector. Core reuses the **same SSRF-safe transport and
IP policy as [webhooks](/webhooks/security)**, so there is one hardened egress path, not two.

::: danger Lifecycle Hooks never run your code
Lifecycle Hooks are **external HTTP** only. They do **not** execute code inside Core. The legacy
in-process **Cloud Code** hooks (`beforeSave` / `afterSave` cloud functions) remain **disabled**
and unchanged — they still answer `503 CLOUD_CODE_DISABLED`
([Not included](/guide/not-included#cloud-code-functions-and-hooks)). Lifecycle Hooks are a
separate subsystem with their own tables, config, routes, and capabilities; they do not change
the Cloud Code status in either direction.
:::

## Network-security policy

By default, Core will only call destinations that are:

- **HTTPS only** — the URL must start with `https://`. Plain HTTP is rejected at create/update
  (`422`).
- **Port 443 only** — the allowed-ports list is `[443]` by default.
- **Public addresses only** — private, loopback, link-local, and other non-public ranges are
  rejected.

A URL that fails the destination policy is rejected when you create or update the hook:

```
422 VALIDATION_ERROR
"The lifecycle-hook URL is not an allowed destination."
```

The URL is validated **both** at write time (create/update) **and** at execution time, so a host
that later resolves to a blocked address is refused at the moment of the call too.

## SSRF protections on the wire

Beyond validating the URL string, the transport — the same `SafeCurlWebhookTransport` and
`IpAddressPolicy` webhooks use — is hardened against DNS rebinding and redirect-based SSRF:

- **Resolve-and-pin.** Core resolves the destination's A/AAAA records and pins the pre-validated
  resolved IP to the actual connection, so the host cannot resolve to one address at validation
  time and another at connection time.
- **Reject if any address is blocked.** If **any** resolved address is in a blocked range, the
  call is refused — defeating rebinding tricks that mix a public and a private answer.
- **No redirects, no proxy.** The transport does not follow redirects and does not route through
  a proxy, so a `3xx` to an internal address cannot be chased.
- **TLS verified.** Certificate verification is on; Core will not call an endpoint it cannot
  authenticate over TLS.
- **Bounded response.** A before hook's response body is read up to
  [`before.max_response_bytes`](/lifecycle-hooks/operations#configuration) and no further.

## Operator escape hatches (not user-settable)

Some self-hosted setups need to call an internal endpoint on a trusted network. The webhooks
operator-only settings govern lifecycle hooks too — the SSRF configuration is **shared** from
`config('mozia.webhooks')`:

- `allow_private` — permit private destinations (default **off**).
- `allow_destinations` — an explicit operator allowlist of CIDRs/hosts.

See [Operations → configuration](/lifecycle-hooks/operations#configuration). Enabling these
widens the SSRF surface for **both** webhooks and lifecycle hooks; keep them off unless you need
internal delivery and understand the risk.

## Fail-closed is a security property

A before hook usually encodes a policy or validation that must hold. If Core cannot reach a clean
`allow` — the receiver is down, times out, or returns garbage — it **fails the write closed**
(`422 LIFECYCLE_HOOK_UNAVAILABLE`), rather than letting a write through unchecked. An active
before hook you cannot satisfy stops writes; that is intentional
([semantics](/lifecycle-hooks/semantics#before-hooks-fail-closed)). Deactivate a hook to stop it
gating writes.

## Authorization is re-validated inside the transaction

A before hook can **transform** a write, but it cannot escalate it. After the hook returns a
replacement payload, Core re-runs field, schema, and ACL validation on that payload **inside the
write transaction** — a transform cannot write data the original caller could not. Hook
management itself is a privileged, server-side operation
([REST reference → authorization](/api/lifecycle-hooks#authorization)), and tenant isolation is
preserved: a hook only ever sees and affects its own app.

## Authenticity: verify every request

The network policy protects Core; the **signature** protects your receiver. Core signs every
request with HMAC-SHA256 over the raw body, using the webhooks v1 scheme. Your endpoint must
verify it — otherwise anyone who learns your URL can post a forged decision or a forged event.
See [the hook contract](/lifecycle-hooks/contract) for the exact protocol.

- Verify the `Mozia-Hook-Signature` against the **raw** body.
- Enforce a replay window on `Mozia-Hook-Timestamp`.
- Deduplicate after hooks on `Mozia-Hook-Correlation-Id`.

## Protecting the signing secret

- The signing secret is revealed **exactly once**, at create and at rotate. Store it in a secret
  manager or environment variable, never in source control or a shared chat.
- Core stores it **encrypted at rest** and never returns it in any hook read.
- Rotate it if it may have leaked ([rotation](/lifecycle-hooks/contract#rotation)).

## Privacy

- **The payload leaves Core.** A hook sends record data (and, for before hooks, the proposed
  change) to the URL you configured. Only register endpoints you control or trust, and scope
  hooks with [`collection_id`](/lifecycle-hooks/hooks#collection-scoping) so a receiver gets only
  the collections it needs.
- **Diagnostics are redacted.** Execution history records an outcome, status code, duration, and
  a redacted `error_reason` — never secrets or tokens.
- **History is retained then pruned.** Execution history is kept for a configurable window and
  then deleted ([retention](/lifecycle-hooks/operations#retention)).
- **Management is server-side only.** Hooks are never visible to or manageable by app users; only
  a server key with `lifecycle_hooks.*` capabilities or an authorized dashboard session can see
  or change them.

## Related

- [The hook contract](/lifecycle-hooks/contract) · [Before vs after semantics](/lifecycle-hooks/semantics) ·
  [Operations](/lifecycle-hooks/operations)
- [Webhooks security](/webhooks/security) — the shared SSRF transport and policy
- [Platform security](/guide/security)
