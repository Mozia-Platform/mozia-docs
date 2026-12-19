# API — Functions

:::warning Functions Runtime is BETA and off by default
The Functions Runtime is a **BETA** subsystem in **Core 1.6.0**. It is
**disabled by default** (`MOZIA_FUNCTIONS_AVAILABLE=false`) and **fail-closed**: without a healthy,
hostile-code-safe isolation provider, activation is blocked and every invocation is `rejected`. See
the [Functions Runtime overview](/functions/).
:::

Function management and invocation is a **privileged server-key** surface. All routes are under
`/api/apps/{app}/functions`. These routes are **additive** and **replace** the legacy Cloud Code
function stub endpoints; existing routes are unchanged.

::: tip Not the Cloud Code routes
This is the **new, out-of-process** Functions Runtime API. It is unrelated to the disabled
in-process Cloud Code `functions` / `hooks` routes, which still answer `503 CLOUD_CODE_DISABLED`
([Not included](/guide/not-included#cloud-code-functions-and-hooks)). Core never runs your code in
its own process; it orchestrates a sandboxed subprocess ([Security](/functions/security)).
:::

## Authorization and capabilities {#authorization}

Principals are checked independently:

| Principal | How it is authorized |
| --- | --- |
| **Server API key** | Gated by the capability registry **before** the method runs: `functions.read` for reads, `functions.manage` for create/update/delete/deploy/activate/secrets, `functions.invoke` for invoke. |
| **Dashboard session** | Passes the key middleware on app membership, then is re-gated by the App policy (a view ability for reads, a manage ability for writes, an invoke ability for invoke). |

A public app key or an app-user session holds no `functions.*` capability and **cannot manage**
functions. An **app-user session may invoke** a function **only** when the function's `invoke_auth`
includes `app_user` **and** the caller is an authenticated app user — never unauthenticated, never
public. The dashboard/invoke check reads the request's `principal` attribute (not an app context),
closing the historical push authorization gap.

| Outcome | Status | Body |
| --- | --- | --- |
| Capability / ability denied | `403` | `{ "success": false, "message": ..., "code": "FORBIDDEN" }` |
| Id belongs to another app | `404` | Never leaks whether the id exists |
| Feature off and a call needs it | `503` | `{ "success": false, "code": "FUNCTIONS_UNAVAILABLE" }` |
| Isolation unavailable (activate/invoke) | `422` / `rejected` | `{ "success": false, "code": "FUNCTIONS_ISOLATION_UNAVAILABLE" }` |

## Response envelopes {#envelopes}

All responses use Core's shared envelopes:

| Kind | Shape |
| --- | --- |
| success | `{ "success": true, "data": <obj>, "meta"?: <obj> }` |
| resource | `{ "success": true, "data": <obj> }` |
| paginated | `{ "success": true, "data": [<obj>...], "meta": { "limit": int, "skip": int, "total": int } }` |
| deleted | `{ "success": true, "message": <str> }` |
| error | `{ "success": false, "message": <str>, "code": <str>, "errors"?: <obj> }` |

**Error `code` map:** `400 BAD_REQUEST` · `401 UNAUTHENTICATED` · `403 FORBIDDEN` ·
`404 NOT_FOUND` · `409 CONFLICT` · `422 VALIDATION_ERROR` · `500 SERVER_ERROR` ·
`503 SERVICE_UNAVAILABLE`. See [Errors](/api/errors).

**Functions-specific codes:** `FUNCTIONS_UNAVAILABLE` (`503`, feature off),
`FUNCTIONS_ISOLATION_UNAVAILABLE` (`422` on activate; invocation status `rejected`),
`FUNCTIONS_DEPTH_EXCEEDED` (invocation status `rejected`).

**Pagination (list endpoints):** `limit` (default 25, clamped 1–100) and `skip` (default 0,
minimum 0).

## Operations at a glance

| # | Method | Path (under `/api`) | Capability | Dashboard ability |
| --- | --- | --- | --- | --- |
| 1 | `GET` | `/apps/{app}/functions` | `functions.read` | view |
| 2 | `POST` | `/apps/{app}/functions` | `functions.manage` | manage |
| 3 | `GET` | `/apps/{app}/functions/{function}` | `functions.read` | view |
| 4 | `PATCH` | `/apps/{app}/functions/{function}` | `functions.manage` | manage |
| 5 | `DELETE` | `/apps/{app}/functions/{function}` | `functions.manage` | manage |
| 6 | `POST` | `/apps/{app}/functions/{function}/revisions` | `functions.manage` | manage |
| 7 | `GET` | `/apps/{app}/functions/{function}/revisions` | `functions.read` | view |
| 8 | `POST` | `/apps/{app}/functions/{function}/activate` | `functions.manage` | manage |
| 9 | `POST` | `/apps/{app}/functions/{function}/deactivate` | `functions.manage` | manage |
| 10 | `PUT` | `/apps/{app}/functions/{function}/secrets/{name}` | `functions.manage` | manage |
| 11 | `DELETE` | `/apps/{app}/functions/{function}/secrets/{name}` | `functions.manage` | manage |
| 12 | `POST` | `/apps/{app}/functions/{function}/invoke` | `functions.invoke` | invoke |
| 13 | `GET` | `/apps/{app}/functions/{function}/invocations` | `functions.read` | view |
| 14 | `GET` | `/apps/{app}/functions/{function}/invocations/{id}` | `functions.read` | view |

The `{function}` segment accepts the function's `name` (unique per app) or its id.

## The function object

Returned by show, index, create, update, activate, and deactivate. The **source and secrets are
never present**.

```json
{ "id": 12, "name": "order-total", "runtime": "javascript",
  "description": "Compute an order total", "active": true,
  "active_revision_id": 44,
  "timeout_ms": 5000, "memory_mb": 128, "max_concurrency": 5,
  "invoke_auth": ["server"], "app_user_access": null,
  "execution_identity": "caller", "service_grants": [],
  "allow_net": false, "allow_env": ["CURRENCY"],
  "created_at": "2026-12-18T12:00:00.000000Z",
  "updated_at": "2026-12-18T12:00:00.000000Z" }
```

## The revision object

Immutable, content-addressed. The **source is never present** on a read.

```json
{ "id": 44, "revision": 3, "digest": "9f2b…<64 hex>…c01a",
  "entrypoint": "main.js", "size_bytes": 2048,
  "created_at": "2026-12-18T12:05:00.000000Z" }
```

## The invocation object

The single record of status, result, logs, and history.

```json
{ "id": 9001, "function_id": 12, "revision_id": 44,
  "correlation_id": "3f1c0b7e-0000-4a2b-9c1d-000000000000",
  "mode": "async", "trigger": "api", "depth": 0,
  "status": "succeeded", "attempts": 1, "duration_ms": 128, "exit_code": 0,
  "result": { "ok": true, "total": 19.98 },
  "error_code": null, "error_message": null,
  "logs": "processing order\n", "truncated": false,
  "started_at": "2026-12-18T12:10:00.100000Z",
  "finished_at": "2026-12-18T12:10:00.228000Z",
  "created_at": "2026-12-18T12:10:00.000000Z" }
```

`status` is one of `queued`, `processing`, `succeeded`, `failed`, `timeout`, `oom`, `cancelled`,
`rejected`. `mode` is `sync` or `async`. `trigger` is `api`, `dashboard`, `lifecycle_hook`, `cli`,
or `schedule`. `result` is bounded to `functions.max_output_bytes` (256 KiB) and `logs` to
`functions.max_log_bytes` (64 KiB); `error_message` and `logs` are secret-redacted.

---

## 1. List functions {#list-functions}

```bash
curl -s "https://core.example.com/api/apps/1/functions?limit=25&skip=0" \
  -H "X-Mozia-Api-Key: SERVER_KEY" -H 'Accept: application/json'
```

Returns a paginated list of function objects (no source, no secrets).

## 2. Create a function {#create-a-function}

```bash
curl -s -X POST https://core.example.com/api/apps/1/functions \
  -H "X-Mozia-Api-Key: SERVER_KEY" \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"name":"order-total","runtime":"javascript",
       "description":"Compute an order total",
       "timeout_ms":5000,"memory_mb":128,"max_concurrency":5,
       "invoke_auth":["server"],"allow_net":false,
       "allow_env":["CURRENCY"],"env":{"CURRENCY":"USD"}}'
```

| Field | Required | Rules |
| --- | --- | --- |
| `name` | **yes** | String; unique per app (`(app_id, name)`); immutable after create |
| `runtime` | no | `javascript` (the only runtime in 1.6.0); default `javascript` |
| `description` | no | String, nullable |
| `timeout_ms` | no | Integer; default 5000, clamped to `max_timeout_ms` (60000) |
| `memory_mb` | no | Integer; default 128, clamped to `max_memory_mb` (512) |
| `max_concurrency` | no | Integer; default 5 |
| `invoke_auth` | no | Set of `server` / `dashboard` / `app_user`; default `["server"]`. Never public |
| `allow_net` | no | Boolean, default `false`; when true, grants scoped Core **record** access via the in-process broker (`context.mozia`) — not raw network egress |
| `app_user_access` | no | `{ "app_user_ids": number[] }` or `null`. Narrows `app_user` invocation to these app users; `null` = any app user of the app |
| `execution_identity` | no | `caller` (default) or `service`. The Core-broker identity the function acts as |
| `service_grants` | no | For `service`: a subset of `records.read` / `records.write` |
| `allow_env` | no | Array of env/secret names exposed to the sandbox |
| `env` | no | Non-secret config map, **write-only**: stored encrypted and passed to the sandbox, but **never returned on a read** (the function object omits `env`). List the names you want visible to the sandbox in `allow_env` too |

**`201`** returns the function object. A new function is **inactive** — it runs nothing until a
revision is deployed and activated.

| Error | When |
| --- | --- |
| `422` `VALIDATION_ERROR` | Missing/invalid `name`, unknown `runtime`, invalid `invoke_auth` value, or a limit above its ceiling |
| `409` `CONFLICT` | A function with the same `name` already exists in the app |
| `503` `FUNCTIONS_UNAVAILABLE` | The runtime is disabled |

## 3. Show a function {#show-a-function}

```bash
curl -s https://core.example.com/api/apps/1/functions/order-total \
  -H "X-Mozia-Api-Key: SERVER_KEY" -H 'Accept: application/json'
```

Returns one function object (metadata + active revision digest; no source, no secrets). A function
in another app returns `404`.

## 4. Update a function {#update-a-function}

A partial update — send only the fields to change. `name` and `runtime` are **immutable**.

```bash
curl -s -X PATCH https://core.example.com/api/apps/1/functions/order-total \
  -H "X-Mozia-Api-Key: SERVER_KEY" \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"timeout_ms":8000,"max_concurrency":10,"invoke_auth":["server","dashboard"]}'
```

Updatable: `description`, `timeout_ms`, `memory_mb`, `max_concurrency`, `invoke_auth`, `app_user_access`, `allow_net`,
`allow_env`, `env`. Secrets and source are never set here. Returns the updated function object.

## 5. Delete a function {#delete-a-function}

```bash
curl -s -X DELETE https://core.example.com/api/apps/1/functions/order-total \
  -H "X-Mozia-Api-Key: SERVER_KEY" -H 'Accept: application/json'
```

**`200`** — a soft delete:

```json
{ "success": true, "message": "Function deleted." }
```

Past invocations are retained for diagnostics and pruned on the operator's schedule.

## 6. Deploy a revision {#deploy-a-revision}

Inserts a new **immutable** revision and returns its number and SHA-256 `digest`. Deploying does
**not** activate.

```bash
curl -s -X POST https://core.example.com/api/apps/1/functions/order-total/revisions \
  -H "X-Mozia-Api-Key: SERVER_KEY" \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"entrypoint":"main.js","source":"export default (input, ctx) => ({ ok: true });"}'
```

| Field | Required | Rules |
| --- | --- | --- |
| `source` | **yes** | The artifact bytes/bundle (entry module + any vendored deps). Bounded by `max_output_bytes` policy for uploads |
| `entrypoint` | no | Default `main.js` |

**`201`** returns the [revision object](#the-revision-object). A deploy with bytes identical to an
existing revision (same `digest`) is rejected `409 CONFLICT`.

## 7. List revisions {#list-revisions}

```bash
curl -s "https://core.example.com/api/apps/1/functions/order-total/revisions?limit=25&skip=0" \
  -H "X-Mozia-Api-Key: SERVER_KEY" -H 'Accept: application/json'
```

Returns a paginated list of revision objects (no source).

## 8. Activate a revision {#activate-a-revision}

Points the function at a revision and marks it `active`. **Gated** by the isolation gate.

```bash
curl -s -X POST https://core.example.com/api/apps/1/functions/order-total/activate \
  -H "X-Mozia-Api-Key: SERVER_KEY" \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"revision":3}'
```

| Field | Required | Rules |
| --- | --- | --- |
| `revision` | no | The revision number to activate; defaults to the latest |

Returns the function object with `active: true` and the chosen `active_revision`.

| Error | When |
| --- | --- |
| `422` `FUNCTIONS_ISOLATION_UNAVAILABLE` | No healthy hostile-code-safe provider and no opt-in — activation is refused ([Security](/functions/security#fail-closed-the-isolation-gate)) |
| `404` | The revision does not belong to this function |

## 9. Deactivate a function {#deactivate-a-function}

```bash
curl -s -X POST https://core.example.com/api/apps/1/functions/order-total/deactivate \
  -H "X-Mozia-Api-Key: SERVER_KEY" -H 'Accept: application/json'
```

No body. Returns the function object with `active: false`. A deactivated function is inert —
invocations are refused and nothing runs.

## 10. Set a secret {#set-secret}

**Write-only** — the value is never returned by any read, is redacted from logs and output, and is
revealed implicitly only to the sandbox.

```bash
curl -s -X PUT https://core.example.com/api/apps/1/functions/order-total/secrets/STRIPE_KEY \
  -H "X-Mozia-Api-Key: SERVER_KEY" \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"value":"sk_test_…"}'
```

| Field | Required | Rules |
| --- | --- | --- |
| `value` | **yes** | The secret value; stored encrypted at rest |

**`200`** returns an acknowledgement (the name and a bumped `secret_version`), **never** the value.
Add the name to the function's `allow_env` for it to reach the sandbox.

## 11. Delete a secret {#delete-secret}

```bash
curl -s -X DELETE https://core.example.com/api/apps/1/functions/order-total/secrets/STRIPE_KEY \
  -H "X-Mozia-Api-Key: SERVER_KEY" -H 'Accept: application/json'
```

**`200`** — a deleted envelope.

## 12. Invoke a function {#invoke-a-function}

Runs the active revision. Requires the `functions.invoke` capability (or an authorized app-user
session for an `app_user` function). Every invocation passes the isolation gate first.

```bash
# Synchronous
curl -s -X POST https://core.example.com/api/apps/1/functions/order-total/invoke \
  -H "X-Mozia-Api-Key: SERVER_KEY" \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"mode":"sync","input":{"items":[{"price":9.99,"qty":2}]}}'
```

| Field | Required | Rules |
| --- | --- | --- |
| `mode` | no | `sync` or `async`; **default `async`** (returns `202` with a `queued` invocation — needs a running queue worker + the dispatch reconciler). Pass `"mode": "sync"` for an inline `200` with the result |
| `input` | no | JSON value passed to the handler as `input`; default `{}` |

**Sync → `200`** returns the completed invocation object (bounded `result`, redacted `logs`). On
expiry the invocation status is `timeout`.

**Async → `202`** returns the queued invocation; poll [show invocation](#show-invocation):

```json
{ "success": true, "data": {
  "id": 9002, "status": "queued", "mode": "async",
  "correlation_id": "7a2d0c91-0000-4b3c-8d2e-000000000000",
  "created_at": "2026-12-18T12:20:00.000000Z" } }
```

| Error | When |
| --- | --- |
| `403` `FORBIDDEN` | The principal is not permitted by the function's `invoke_auth` |
| `409` | The function is not active (no active revision) |
| `422` / `rejected` | `FUNCTIONS_ISOLATION_UNAVAILABLE` (no safe provider) or `FUNCTIONS_DEPTH_EXCEEDED` (recursion guard) |
| `503` `FUNCTIONS_UNAVAILABLE` | The runtime is disabled |

::: warning Async is at-least-once
An async invocation may run more than once. Make the function idempotent and deduplicate on
`correlation_id` ([Invocation](/functions/invocation#at-least-once-not-exactly-once)).
:::

## 13. List invocations {#list-invocations}

```bash
curl -s "https://core.example.com/api/apps/1/functions/order-total/invocations?limit=25&skip=0" \
  -H "X-Mozia-Api-Key: SERVER_KEY" -H 'Accept: application/json'
```

Returns a paginated list of invocation objects, newest first — the status/history/logs surface.

## 14. Show an invocation {#show-invocation}

```bash
curl -s https://core.example.com/api/apps/1/functions/order-total/invocations/9001 \
  -H "X-Mozia-Api-Key: SERVER_KEY" -H 'Accept: application/json'
```

Returns one [invocation object](#the-invocation-object) — status, bounded `result`, redacted
`logs`, timing, `attempts`, and `correlation_id`.

## Related

- [Functions Runtime overview](/functions/) · [Managing functions](/functions/managing-functions) ·
  [Invocation](/functions/invocation)
- [Writing a function](/functions/writing-functions) · [Security and isolation](/functions/security)
- [Errors](/api/errors) · [Keys](/api/keys) · [Lifecycle Hooks API](/api/lifecycle-hooks)