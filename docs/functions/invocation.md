# Invocation

:::warning Functions Runtime is BETA and off by default
The Functions Runtime is a **BETA** subsystem on the **Core 1.6.0** branch (unreleased). It is
**disabled by default** (`MOZIA_FUNCTIONS_AVAILABLE=false`) and **fail-closed**. Async invocation
is **at-least-once**, not exactly-once — deduplicate on `correlation_id`. See the
[Functions Runtime overview](/functions/).
:::

Invoking a function runs its active revision in the sandbox and records a `function_invocations`
row — the single source of status, result, logs, and history. Every invocation goes through the
[isolation gate](/functions/security#fail-closed-the-isolation-gate) first; if no safe provider is
available, the invocation is `rejected` without running code.

## Sync vs async

An invocation runs in one of two modes, chosen by the `mode` field:

| | **`sync`** | **`async`** |
| --- | --- | --- |
| How | The controller runs the invocation inline through the provider and waits | The controller inserts a `queued` row and returns immediately |
| Returns | The bounded `result` (or `timeout`) | The invocation id and `correlation_id`; poll for the result |
| Response status | `200` | `202` |
| Budget | A bounded wall-clock budget on the request path | The function's `timeout_ms`, run by the worker |
| Used by | Direct API/dashboard calls, before-hook validation | After-hooks, schedules, fire-and-forget work |
| Executes code in the API process? | **No** — still out-of-process via the provider; the API only waits | **No** — the worker orchestrates the sandbox |

```bash
# Synchronous — get the result back
curl -s -X POST https://core.example.com/api/apps/1/functions/order-total/invoke \
  -H "X-Mozia-Api-Key: SERVER_KEY" \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"mode":"sync","input":{"items":[{"price":9.99,"qty":2}]}}'
```

```bash
# Asynchronous — enqueue and poll
curl -s -X POST https://core.example.com/api/apps/1/functions/order-total/invoke \
  -H "X-Mozia-Api-Key: SERVER_KEY" \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"mode":"async","input":{"items":[{"price":9.99,"qty":2}]}}'
```

An async invocation requires a running worker and the dispatch reconciler
([Operations](/functions/operations#worker-and-scheduler-requirements)).

## Status lifecycle

An invocation's `status` moves through:

```
queued → processing → succeeded
                    ↘ failed | timeout | oom | cancelled | rejected
```

| Status | Meaning |
| --- | --- |
| `queued` | Inserted, awaiting the worker (async) |
| `processing` | Claimed by the worker and running in the sandbox |
| `succeeded` | Returned a result within its limits |
| `failed` | The handler threw, or the provider reported a non-recoverable failure |
| `timeout` | Exceeded `timeout_ms`; the sandbox was killed |
| `oom` | Exceeded `memory_mb` |
| `cancelled` | Cancelled before it ran |
| `rejected` | Refused before running — isolation unavailable, depth exceeded, or auth |

## At-least-once, not exactly-once

Async invocation is **at-least-once**. The worker claims a row with a fenced atomic update and a
stale-claim timeout; if a worker dies mid-run, the row is reclaimed and **re-run**. That means the
**same invocation may execute more than once**.

::: danger Deduplicate on `correlation_id`
The Functions Runtime does **not** guarantee exactly-once execution. If your function has side
effects (writes, external calls), make it **idempotent**: use `context.correlationId` as an
idempotency key so a duplicate run is a no-op. This is the function author's responsibility.
:::

Only **transient** `isolation_error` results are retried, with a bounded backoff; every other
terminal status (`failed`, `timeout`, `oom`, `rejected`) is **not** retried.

## Recursion depth guard

Every invocation carries a `depth`. An invocation triggered **from inside** a running function (for
example, one function invoking another, or a lifecycle hook that fans out) carries `depth + 1`. At
`depth >= functions.max_depth` (default **3**) the invocation is **`rejected`** before it runs, so
a chain cannot recurse without bound.

## Status, result, and logs

Read one invocation to get its status, bounded `result`, redacted `logs`, timing, and `truncated`
flag:

```bash
curl -s https://core.example.com/api/apps/1/functions/order-total/invocations/9001 \
  -H "X-Mozia-Api-Key: SERVER_KEY" -H 'Accept: application/json'
```

```json
{ "success": true, "data": {
  "id": 9001, "function_id": 12, "revision_id": 44,
  "correlation_id": "3f1c0b7e-0000-4a2b-9c1d-000000000000",
  "mode": "async", "trigger": "api", "depth": 0,
  "status": "succeeded", "attempts": 1, "duration_ms": 128, "exit_code": 0,
  "result": { "ok": true, "total": 19.98, "currency": "USD" },
  "error_code": null, "error_message": null,
  "logs": "processing order\n", "truncated": false,
  "started_at": "2026-12-18T12:10:00.100000Z",
  "finished_at": "2026-12-18T12:10:00.228000Z",
  "created_at": "2026-12-18T12:10:00.000000Z" } }
```

- `result` is bounded by `functions.max_output_bytes` (256 KiB); `logs` by `functions.max_log_bytes`
  (64 KiB). Beyond either, `truncated` is `true`.
- `error_message` and `logs` are **secret-redacted** before they are stored.

## History

List a function's invocations, newest first, for an audit and debugging surface:

```bash
curl -s "https://core.example.com/api/apps/1/functions/order-total/invocations?limit=25&skip=0" \
  -H "X-Mozia-Api-Key: SERVER_KEY" -H 'Accept: application/json'
```

See [list invocations](/api/functions#list-invocations).

## Triggers

The `trigger` field records what caused an invocation: `api`, `dashboard`, `lifecycle_hook`, `cli`,
or `schedule`. Lifecycle integration is a **safe subset**:

- An **after** lifecycle hook may trigger an **async** invocation (`trigger=lifecycle_hook`,
  `depth+1`), fully decoupled from the write transaction — enqueue only.
- A **before** lifecycle hook may call a function **synchronously** for validation **only when
  hardened isolation is available**, with a bounded timeout, **fail-closed** (the write is rejected
  on error). If isolation is unavailable, the write is rejected — never bypassed.

## Related

- [Writing a function](/functions/writing-functions) — `input`, `result`, `logs`, and `context`
- [Managing functions](/functions/managing-functions) — limits, concurrency, `invoke_auth`
- [REST API reference](/api/functions) — the invoke endpoint and the invocation object
- [Security and isolation](/functions/security) — the gate every invocation passes through