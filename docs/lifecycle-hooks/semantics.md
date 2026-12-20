# Before vs after semantics

:::warning Lifecycle Hooks are BETA in Core 1.5.0
Lifecycle Hooks ship in **Core 1.5.0** as **BETA**: the feature is inert until an operator
creates an **active** hook, a **before** hook that cannot be satisfied **fails the write closed**,
and **after** hooks are delivered **at-least-once** — deduplicate on `Mozia-Hook-Correlation-Id`.
See the [Lifecycle Hooks overview](/lifecycle-hooks/).
:::

Before and after hooks behave very differently. A before hook can **change or block** a write and
runs **synchronously**; an after hook **reacts** to a committed write and runs **asynchronously**.
This page is the behavioural contract for both.

## Where hooks run relative to the transaction

The core rule: **Core never holds a database lock across an external HTTP call.**

```mermaid
sequenceDiagram
  participant C as Caller
  participant Core
  participant H as Your receiver
  participant DB
  C->>Core: create / update / delete
  Core->>H: before hooks (outside any transaction)
  H-->>Core: allow / reject / (transform)
  Note over Core,DB: short transaction opens only after "allow"
  Core->>DB: re-validate authz + schema, write, enqueue after-hooks
  DB-->>Core: commit
  Core-->>C: result
  Core->>H: after hooks (async worker, post-commit)
```

- **Before hooks run outside the transaction.** No row or quota lock is held while Core waits on
  your receiver.
- **After "allow", Core opens a short transaction** that re-validates authorization and schema on
  the (possibly transformed) payload, performs the write, records it to the outbox, and
  **enqueues the after hooks inside the same transaction**.
- **A rolled-back write enqueues nothing**, so an after hook never fires for a write that did not
  commit. The worker sends only post-commit.

## Before hooks

### The decision

A before hook's receiver returns **HTTP 200** with a JSON decision:

```json
{ "decision": "allow" | "reject", "reason"?: "<surfaced on reject>", "data"?: { } }
```

| Response | Effect |
| --- | --- |
| `allow`, no `data` | The write proceeds unchanged. Outcome `allowed`. |
| `allow` + `data`, hook has `transform_allowed` | The write payload is **replaced** by `data`, then re-validated. Outcome `transformed`. |
| `allow` + `data`, hook **lacks** `transform_allowed` | `data` is **ignored**; the write proceeds unchanged. Outcome `allowed` (not `transformed`). |
| `reject` | The write fails `422 LIFECYCLE_HOOK_REJECTED`; the `reason` is surfaced to the caller. |

Before hooks for a write run **in sequence**, in the [deterministic order](/lifecycle-hooks/events#ordering-within-a-write).
A transform from one hook becomes the input to the next, and any hook may reject or fail the
chain. A transformed payload is **re-validated** against field, schema, and ACL rules inside the
transaction — a hook cannot write data the caller could not.

### Before hooks fail closed {#before-hooks-fail-closed}

An active before hook that **cannot be satisfied blocks the write**. There is no "best effort" —
if Core cannot get a clean `allow`, the write fails:

| Condition | Result |
| --- | --- |
| `reject` decision | `422 LIFECYCLE_HOOK_REJECTED` (reason surfaced) |
| Non-200 response, connection error, timeout, unparseable body, oversized body | `422 LIFECYCLE_HOOK_UNAVAILABLE` |
| Recursion depth limit reached (see below) | `422` — outcome `blocked` |

Fail-closed is deliberate: a before hook usually encodes a policy or validation that must hold,
so a hook that is down must stop the write, not wave it through. If a hook is temporarily broken
and you would rather let writes through, **deactivate** it
([Managing hooks](/lifecycle-hooks/hooks#activate-and-deactivate)).

Before hooks are **synchronous and are not retried** — the result is immediate, and bounded by a
short timeout.

## After hooks

After hooks fire once the write is durable. They cannot change the write — it is already done.

### At-least-once delivery

- **At-least-once.** Core retries ambiguous and transient failures, so a receiver may see the
  same after-hook request **more than once**. There is **no exactly-once** delivery.
- **Deduplicate on the correlation id.** The `Mozia-Hook-Correlation-Id` is stable across
  retries of the same write's after hook. Record processed correlation ids durably and skip a
  repeat ([contract](/lifecycle-hooks/contract#deduplication)).
- **2xx means accepted, not processed.** A `2xx` tells Core your endpoint accepted the request;
  it does not prove downstream work finished. Acknowledge fast, then process out of band.

### Retry and backoff

A non-2xx response, a timeout, or a transport error schedules a retry with jittered exponential
backoff, bounded by [`after.max_attempts`](/lifecycle-hooks/operations#configuration) (default
**8**). After attempts are exhausted the delivery is `failed` and kept in history. The worker is
claim-fenced, so a delivery is sent by one worker at a time.

## Concurrency: the stale-record guard

Because before hooks run **outside** the transaction, the record can change between the moment a
before hook sees it and the moment Core writes. Core closes this window on **update**:

1. Before running the update's before hooks, Core captures a snapshot version
   (`record.updated_at`).
2. After the before hooks allow, Core opens the transaction and **re-fetches the record
   `FOR UPDATE`**.
3. If `record.updated_at` no longer matches the snapshot, a concurrent write changed the record
   first. Core **fails closed** with `409 LIFECYCLE_STALE_RECORD` rather than writing over the
   change.

Retry the write; the before hooks run again against the current record. This keeps a before
hook's decision and transform from being applied to a record it never saw.

## Recursion: the depth limit

A hook receiver may itself call the Mozia API, and that write may fire more hooks. Left
unbounded, a hook that writes back into its own collection could loop forever. Core bounds this:

- The write context carries a `depth`. An API request made **from** a hook echoes the
  `Mozia-Hook-Depth` header, and after-hook deliveries carry `depth + 1`.
- Before running hooks, if `depth >= `[`before.max_depth`](/lifecycle-hooks/operations#configuration)
  (default **3**), before hooks are **blocked**: the write fails `422` with outcome `blocked`.

This prevents an infinite hook → write → hook loop while still allowing a bounded, intentional
chain. Propagate the `Mozia-Hook-Depth` header on any API call your receiver makes so the guard
can see the chain.

## Failure model at a glance

| Phase | On failure | Retried? | Effect on the write |
| --- | --- | --- | --- |
| **before** | fail-closed | No (synchronous) | Write fails `422` (or `409` on a stale update) |
| **after** | retry, then `failed` + history | Yes, bounded backoff | None — the write already committed |

## Next

- [The hook contract](/lifecycle-hooks/contract) — the signed request and the decision shape
- [Events and ordering](/lifecycle-hooks/events) — which hooks run, and in what order
- [Security](/lifecycle-hooks/security) — why before hooks fail closed, and the SSRF policy
- [Operations](/lifecycle-hooks/operations) — the timeouts, bounds, and retry keys
