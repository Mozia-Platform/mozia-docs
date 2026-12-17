# Lifecycle Hooks

Lifecycle Hooks let Mozia Core call your own server over HTTPS at the moment a record is about
to change or has just changed. You register a hook against an app, choose an event
(`beforeCreate`, `afterUpdate`, and so on), and Core sends a signed JSON request to your
endpoint — so your systems can **validate, transform, or react to** a write without Core ever
running your code.

:::warning Lifecycle Hooks are BETA in Core 1.5.0
Lifecycle Hooks ship in **Core 1.5.0** as **BETA**: the feature is inert until an operator
creates an **active** hook, a **before** hook that cannot be satisfied **fails the write closed**,
and **after** hooks are delivered **at-least-once** — a receiver may see a duplicate, so
deduplicate on `Mozia-Hook-Correlation-Id`. See the pages below for the exact behaviour.
:::

:::danger Lifecycle Hooks are not Cloud Code
Lifecycle Hooks are an **external HTTP** subsystem. They are **separate** from the legacy
in-process **Cloud Code** hooks (`beforeSave` / `afterSave` cloud functions), which remain
**disabled** — creating, activating, or invoking a Cloud Code function or hook still answers
`503 CLOUD_CODE_DISABLED` ([Not included](/guide/not-included#cloud-code-functions-and-hooks)).
Core never executes code you upload. A Lifecycle Hook is an HTTPS call to a URL you control,
signed and SSRF-protected, exactly like a [webhook](/webhooks/).
:::

## What Lifecycle Hooks are for

A Lifecycle Hook turns a record mutation inside an app into an outbound HTTPS request to a URL
you control, at a chosen point in the write. Typical uses:

- **Validate a write before it commits** — a `beforeCreate` / `beforeUpdate` hook can inspect
  the proposed data and **reject** the write with a reason that is surfaced to the caller.
- **Transform a write before it commits** — a before hook with `transform_allowed` can return a
  replacement payload, which Core re-validates and then writes.
- **React after a write commits** — an `afterCreate` / `afterUpdate` / `afterDelete` hook fires
  once the change is durable, to sync another system, send a message, or kick off a job.
- **Enforce an invariant across your estate** — gate every write to a collection on an external
  policy service, fail-closed, without embedding that logic in Core.

Core makes the HTTP call; your receiver decides the outcome. Core never runs your code.

## Before vs after at a glance

| | **Before** hooks | **After** hooks |
| --- | --- | --- |
| Events | `beforeCreate` `beforeUpdate` `beforeDelete` `beforeSave` | `afterCreate` `afterUpdate` `afterDelete` `afterSave` |
| When | **Synchronously**, on the request path, **outside** the DB transaction | **Asynchronously**, after the write commits |
| Can change the write? | Yes — `allow` + `reject`, and optionally transform the payload | No — the write is already done |
| On failure | **Fail-closed**: the write fails (`422`) | **Retried** with backoff, up to `max_attempts` |
| Delivery | Exactly once per write (synchronous) | **At-least-once**; deduplicate on the correlation id |

See [Before vs after semantics](/lifecycle-hooks/semantics) for the full model.

## How it fits together

```mermaid
flowchart LR
  A[API write: create / update / delete] --> B{Active before-hook?}
  B -->|no| W[(Write committed)]
  B -->|yes| H1[Your receiver]
  H1 -->|allow| W
  H1 -->|reject / unavailable| X[Write fails 422]
  W --> E[Enqueue after-hooks in the same transaction]
  E -->|HTTPS POST, HMAC-signed| H2[Your receiver]
  H2 -->|2xx accepted| E
  H2 -->|non-2xx / timeout| Q[Retry with backoff]
```

- **Hooks are managed** through a **privileged server API-key** surface (capabilities
  `lifecycle_hooks.read` / `lifecycle_hooks.manage`) or an authorized **dashboard session** —
  never from a client app. See the [REST API reference](/api/lifecycle-hooks).
- **Before hooks run outside the DB transaction** — Core never holds a row or quota lock across
  an external HTTP call. After the hook allows the write, Core opens a short transaction,
  re-validates authorization and schema, and commits ([semantics](/lifecycle-hooks/semantics)).
- **After hooks are enqueued inside that transaction** — a rolled-back write produces no
  delivery, so an after hook never fires for a write that did not commit.
- **Every request is signed** with HMAC-SHA256 over the exact raw body, reusing the
  [webhooks v1 signing scheme](/webhooks/signatures), so your receiver can verify it came from
  Core ([the hook contract](/lifecycle-hooks/contract)).
- **Destinations are locked down**: HTTPS only, port 443, public addresses only, with the same
  SSRF protections as webhooks ([Security](/lifecycle-hooks/security)).

## Inert until you create an active hook

Lifecycle Hooks add **zero overhead** to a write until an operator creates an **active** hook
that matches it. When `config('mozia.lifecycle_hooks.available')` is off, or no active hook
matches the write, Core takes the **byte-for-byte existing write path** behind one indexed
existence check. The feature is opt-in per hook, per app, per collection.

## The server/client boundary

Managing hooks is a **server-side** operation. It requires a server API key holding
`lifecycle_hooks.read` / `lifecycle_hooks.manage`, or a dashboard session with the matching app
abilities. A public app key or an app-user session holds neither and never reaches these routes.
The client SDKs do **not** manage or send lifecycle hooks, the same boundary as webhooks.

## Where to go next

- [Getting started](/lifecycle-hooks/getting-started) — create your first hook and receive a request
- [Managing hooks](/lifecycle-hooks/hooks) — fields, lifecycle, activate/deactivate, scoping
- [Events and ordering](/lifecycle-hooks/events) — the event taxonomy and deterministic ordering
- [Before vs after semantics](/lifecycle-hooks/semantics) — fail-closed, transform, concurrency, recursion
- [The hook request/response contract](/lifecycle-hooks/contract) — the signed request and the decision you return
- [REST API reference](/api/lifecycle-hooks) — every operation, request/response, and error codes
- [Security](/lifecycle-hooks/security) — SSRF policy, HTTPS-only, fail-closed, secrets
- [Operations](/lifecycle-hooks/operations) — configuration, retention, upgrade and rollback
- [Troubleshooting](/lifecycle-hooks/troubleshooting)
- SDK and tooling: [JavaScript server SDK](/lifecycle-hooks/sdk-javascript) · [CLI](/lifecycle-hooks/cli) · [Dashboard](/lifecycle-hooks/dashboard)
