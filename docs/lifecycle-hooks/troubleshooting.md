# Lifecycle Hooks — Troubleshooting

:::warning Lifecycle Hooks are BETA in Core 1.5.0
Lifecycle Hooks ship in **Core 1.5.0** as **BETA**: the feature is inert until an operator
creates an **active** hook, a **before** hook that cannot be satisfied **fails the write closed**,
and **after** hooks are delivered **at-least-once** — deduplicate on `Mozia-Hook-Correlation-Id`.
See the [Lifecycle Hooks overview](/lifecycle-hooks/).
:::

Symptoms, likely causes, and fixes. For the exact codes, see the
[REST API reference](/api/lifecycle-hooks) and [Errors](/api/errors).

## Writes suddenly fail with 422 LIFECYCLE_HOOK_UNAVAILABLE

An active **before** hook could not be satisfied, so the write **failed closed**
([semantics](/lifecycle-hooks/semantics#before-hooks-fail-closed)). Likely causes:

- **The receiver is down, slow, or returned a non-200.** A before hook must answer HTTP 200 with
  a `decision` within the timeout. Check the receiver and the hook's
  [executions](/api/lifecycle-hooks#list-executions) for `timeout` / `failed` outcomes.
- **The response was unparseable or oversized.** The decision body must be valid JSON within
  [`before.max_response_bytes`](/lifecycle-hooks/operations#configuration).
- **You need writes through now.** [Deactivate](/lifecycle-hooks/hooks#activate-and-deactivate)
  the hook — a deactivated hook is skipped entirely and writes resume.

## A write was rejected with 422 LIFECYCLE_HOOK_REJECTED

This is working as intended: a before hook returned `{ "decision": "reject", … }`. The `reason`
is surfaced to the caller. Inspect the hook's executions for the `rejected` outcome, and fix the
data (or the hook's policy) accordingly.

## An update fails with 409 LIFECYCLE_STALE_RECORD

A concurrent write changed the record between the moment the before hook saw it and the moment
Core tried to commit. Core refuses to write over the change
([concurrency](/lifecycle-hooks/semantics#concurrency-the-stale-record-guard)). **Retry the
write** — the before hooks run again against the current record.

## A write is blocked with outcome `blocked`

The [recursion depth limit](/lifecycle-hooks/semantics#recursion-the-depth-limit)
(`before.max_depth`, default 3) was reached — usually a hook receiver that writes back into a
collection its own hook watches. Break the loop, or propagate the `Mozia-Hook-Depth` header on the
API call your receiver makes so the chain is bounded sooner.

## Creating a hook fails

**`422 VALIDATION_ERROR` — `"The lifecycle-hook URL is not an allowed destination."`**
The URL did not pass the SSRF destination policy. Check that it is `https://`, on port 443, and
resolves to a **public** address. Private, loopback, and link-local destinations are rejected
unless an operator has allowed them ([Security](/lifecycle-hooks/security)).

**`422` on `url`** — The URL is missing, malformed, over 2048 characters, or not HTTPS.

**`422` on `event`** — The value is not one of the eight supported
[events](/lifecycle-hooks/events).

**`422` on `collection_id`** — The collection does not belong to this app. Use a collection id
from the same app, or omit it for an app-wide hook.

**`422` on a duplicate** — A hook already exists for the same `(collection_id, event, url)`. Each
combination is unique ([Managing hooks](/lifecycle-hooks/hooks#creating-a-hook)).

## Requests are rejected before any method runs

**`403 FORBIDDEN`** — The caller lacks the capability or ability. A server key needs
`lifecycle_hooks.read` (reads) or `lifecycle_hooks.manage` (writes); a dashboard session needs the
matching app abilities ([Authorization](/api/lifecycle-hooks#authorization)).

**`401 UNAUTHENTICATED`** — No valid server key or dashboard session was presented. A public app
key or an app-user session never reaches these routes.

**`404 NOT_FOUND`** — The hook or execution id belongs to another app (or does not exist). Core
returns `404` rather than revealing whether the id exists elsewhere.

**`503 LIFECYCLE_HOOKS_UNAVAILABLE`** — The feature is off (`MOZIA_LIFECYCLE_HOOKS_AVAILABLE`) and
a manage call needs it. Enable the feature to manage hooks
([Operations](/lifecycle-hooks/operations#disabling-the-feature)).

## After hooks never arrive

- **Is the hook active?** A deactivated hook runs nothing — activate it
  ([Managing hooks](/lifecycle-hooks/hooks#activate-and-deactivate)).
- **Are workers and the scheduler running?** After hooks are asynchronous. Without persistent
  queue workers and the dispatch schedule, nothing is sent
  ([Operations](/lifecycle-hooks/operations#worker-and-scheduler-requirements)).
- **Is the feature enabled?** If `available` is off, nothing dispatches.
- **Did the write commit?** After hooks are enqueued inside the write transaction. A write that
  rolled back (including one a before hook rejected) enqueues no after hook.
- **Is the event/scope right?** A collection-scoped hook only fires for that collection, and
  `afterSave` fires on create and update but not delete.
- **Send a test request** to isolate the receiver from the write path
  ([test](/api/lifecycle-hooks#test-a-hook)).

## Signature verification fails

- **Verify the raw body.** The most common cause is parsing then re-serializing the body before
  verifying. Sign over the exact bytes you received ([contract](/lifecycle-hooks/contract)).
- **Use the hex-decoded secret as the key.** The HMAC key is `hex2bin(secret)` (32 raw bytes),
  not the 64-character hex string.
- **Sign `"{timestamp}.{rawBody}"`.** Concatenate the `Mozia-Hook-Timestamp` header, a `.`, then
  the raw body.
- **Check the clock.** If your server's time is off by more than your replay window, valid
  requests look stale. Sync NTP.
- **Did you just rotate?** During a rotation, verify against **both** the old and new secret until
  traffic is fully on the new one ([rotation](/lifecycle-hooks/contract#rotation)).

## Duplicate after-hook requests

After delivery is at-least-once, so duplicates are expected under retries. Deduplicate on
`Mozia-Hook-Correlation-Id` and make processing idempotent
([Deduplication](/lifecycle-hooks/contract#deduplication)). There is no exactly-once delivery.

## These are not Cloud Code errors

`503 CLOUD_CODE_DISABLED` is a **different** feature — the disabled in-process Cloud Code hooks
([Not included](/guide/not-included#cloud-code-functions-and-hooks)). Lifecycle Hooks never return
it; they use the `LIFECYCLE_*` codes above. If you see `503 CLOUD_CODE_DISABLED`, you are hitting
the Cloud Code `functions` / `hooks` routes, not lifecycle hooks.

## Related

- [REST API reference](/api/lifecycle-hooks) · [Errors](/api/errors)
- [Before vs after semantics](/lifecycle-hooks/semantics) · [The hook contract](/lifecycle-hooks/contract) ·
  [Operations](/lifecycle-hooks/operations)
