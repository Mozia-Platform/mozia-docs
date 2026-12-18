# Managing functions

:::warning Functions Runtime is BETA and off by default
The Functions Runtime is a **BETA** subsystem on the **Core 1.6.0** branch (unreleased). It is
**disabled by default** (`MOZIA_FUNCTIONS_AVAILABLE=false`) and **fail-closed**: activation is
**blocked** unless a hostile-code-safe isolation provider is healthy, or you take the two explicit
opt-ins. See the [Functions Runtime overview](/functions/) and
[Security and isolation](/functions/security).
:::

A function has a small metadata record and a chain of **immutable revisions**. You create the
function, deploy code as revisions, activate one revision, and configure how it runs. All of this
is server-side ([REST API reference](/api/functions)).

## The function object

A function carries configuration — never its source, never its secrets:

```json
{ "id": 12, "name": "resize-image", "runtime": "javascript",
  "description": "Normalise and compute an order total",
  "active": true,
  "active_revision": { "id": 44, "revision": 3,
    "digest": "9f2b…<64 hex>…c01a", "entrypoint": "main.js" },
  "timeout_ms": 5000, "memory_mb": 128, "max_concurrency": 5,
  "invoke_auth": ["server"], "allow_net": false, "allow_env": ["CURRENCY"],
  "env": { "CURRENCY": "USD" },
  "created_at": "2026-12-18T12:00:00.000000Z",
  "updated_at": "2026-12-18T12:00:00.000000Z" }
```

A function is **inactive** when created. It runs nothing until you deploy a revision and
**activate** it — and activation is **gated** by the [isolation gate](/functions/security#fail-closed-the-isolation-gate).

## Create

Create the function with a name (unique per app) and its configuration:

```bash
curl -s -X POST https://core.example.com/api/apps/1/functions \
  -H "X-Mozia-Api-Key: SERVER_KEY" \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"name":"order-total","runtime":"javascript",
       "description":"Normalise and compute an order total",
       "timeout_ms":5000,"memory_mb":128,"max_concurrency":5,
       "invoke_auth":["server"],"allow_net":false,
       "allow_env":["CURRENCY"],"env":{"CURRENCY":"USD"}}'
```

See [create a function](/api/functions#create-a-function) for every field and its rules.

## Revisions {#revisions}

Code lives in **immutable revisions**. Deploying never overwrites — it **inserts** a new revision
with its own per-function incrementing `revision` number and a SHA-256 **`digest`** of the artifact
bytes. The same bytes always produce the same digest, so what runs is exactly what you deployed.

```bash
curl -s -X POST https://core.example.com/api/apps/1/functions/order-total/revisions \
  -H "X-Mozia-Api-Key: SERVER_KEY" \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"entrypoint":"main.js","source":"export default (input, ctx) => ({ ok: true });"}'
```

The response is the new revision (metadata only — the source is never returned on reads):

```json
{ "success": true, "data": {
  "id": 44, "revision": 3, "digest": "9f2b…<64 hex>…c01a",
  "entrypoint": "main.js", "size_bytes": 2048,
  "created_at": "2026-12-18T12:05:00.000000Z" } }
```

Deploying a revision does **not** activate it — a function keeps running its currently active
revision until you switch. List revisions with
[`GET …/revisions`](/api/functions#list-revisions).

## Activate and deactivate

Activation points the function at a specific revision and is **gated** by the isolation gate: if no
hostile-code-safe provider is healthy (and you have not taken the two explicit opt-ins), activation
is refused.

```bash
# Activate a specific revision
curl -s -X POST https://core.example.com/api/apps/1/functions/order-total/activate \
  -H "X-Mozia-Api-Key: SERVER_KEY" \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"revision":3}'

# Deactivate — the function stops being invokable, no code runs
curl -s -X POST https://core.example.com/api/apps/1/functions/order-total/deactivate \
  -H "X-Mozia-Api-Key: SERVER_KEY" -H 'Accept: application/json'
```

A deactivated function is inert: invocations are refused and nothing executes. Deactivate to stop a
function quickly without deleting it.

## Configuration: limits

Update config with a partial `PATCH` ([update a function](/api/functions#update-a-function)). The
limits are clamped to the operator's configured ceilings ([Operations](/functions/operations#configuration)):

| Field | Default | Ceiling (default) | Meaning |
| --- | --- | --- | --- |
| `timeout_ms` | `5000` | `60000` | Wall-clock budget; on expiry the invocation is `timeout` |
| `memory_mb` | `128` | `512` | Memory cap; exceeding it is `oom` |
| `max_concurrency` | `5` | — | Max simultaneous invocations of this function |

Output is bounded by `functions.max_output_bytes` (256 KiB) and logs by `functions.max_log_bytes`
(64 KiB), both operator-configured rather than per-function.

## Environment and secrets {#secrets}

A function has two kinds of configuration, both injected into the sandbox as environment variables
(only the **declared** names, via `--allow-env`):

- **`env`** — a **non-secret** config map stored encrypted-at-rest but **readable** back through the
  API. Use it for things like `CURRENCY` or `LOG_LEVEL`.
- **Secrets** — stored in a separate table, **write-only**: never returned by any read, never
  logged, and **redacted** from output. Set and delete them individually:

```bash
# Set (or replace) a secret — write-only
curl -s -X PUT https://core.example.com/api/apps/1/functions/order-total/secrets/STRIPE_KEY \
  -H "X-Mozia-Api-Key: SERVER_KEY" \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"value":"sk_live_…"}'

# Delete a secret
curl -s -X DELETE https://core.example.com/api/apps/1/functions/order-total/secrets/STRIPE_KEY \
  -H "X-Mozia-Api-Key: SERVER_KEY" -H 'Accept: application/json'
```

Inside the function, both are available on `context.env` / `context.secrets` and as environment
variables ([Writing a function](/functions/writing-functions#the-context-object)).

::: tip Declare env names with `allow_env`
Only names listed in the function's `allow_env` are passed through to the sandbox
(`--allow-env=<NAMES>`). Add a name to `allow_env` before a function can read a new env value or
secret of that name.
:::

## Who may invoke: `invoke_auth` {#invoke-auth}

Each function declares **who** may invoke it, as a set drawn from three principals. There is
**never** a public, unauthenticated option:

| `invoke_auth` value | Who it allows |
| --- | --- |
| `server` | A server API key holding the `functions.invoke` capability |
| `dashboard` | A dashboard session with the `functions.invoke` permission |
| `app_user` | An **authenticated** app-user session — **only** if the function opts in |

An app-user session may invoke a function **only** when the function lists `app_user` **and** the
caller is an authenticated app user. The default is `["server"]`. See
[authorization](/api/functions#authorization).

## Network and Core access {#network-and-core-access}

`allow_net` is **off** by default — the function has no network at all. Setting `allow_net=true`
grants **scoped Core record access** through an **in-process broker** (`context.mozia.records.*`)
carried over the sandbox's stdio — **not** the network, which stays fully denied. Core performs each
call under a non-master, app-scoped identity limited to `records.read` / `records.write`; broker
calls are capped per invocation (`functions.max_broker_calls`, default 200). In 1.6.0 this is Core
record access, **not** raw internet egress. See
[scoped Core access](/functions/security#secrets-and-scoped-core-access).

### Per-function app-user access policy {#app-user-access}

When `invoke_auth` includes `app_user`, the optional `app_user_access` narrows **which** app users
may invoke: omit it (or `null`) to allow **any** authenticated app user of the app, or set
`{ "app_user_ids": [1, 2, 3] }` to restrict to those app users. The coarse opt-in is `invoke_auth`
itself; app users of another app, and unauthenticated callers, are always refused.

### Execution identity: who the function acts as in Core {#execution-identity}

When a function uses the Core broker (`allow_net`), its record operations run under an EXPLICIT identity:

| `execution_identity` | The broker acts as | Use it when |
| --- | --- | --- |
| `caller` (default) | the invoker — an **app user** is bound to **their own** record ACLs; a server/dashboard caller gets a non-master server-level key; a system trigger (lifecycle/schedule) gets **no** Core access | the function should only touch what the caller can |
| `service` | an explicit, **manage-authorized** identity narrowed to `service_grants` (a subset of `records.read` / `records.write`), regardless of caller | the function needs server-level record access even when invoked by an app user |

An app-user invocation can **never** implicitly elevate to a broader identity — that requires setting
`execution_identity: service` (a manage operation). Per-invocation budgets apply
(`max_broker_calls`, `max_broker_bytes`); secrets must meet a minimum length so they stay redactable.

## Delete

Deleting a function is a **soft delete**. Its invocation history is retained for diagnostics and
pruned on the operator's schedule.

```bash
curl -s -X DELETE https://core.example.com/api/apps/1/functions/order-total \
  -H "X-Mozia-Api-Key: SERVER_KEY" -H 'Accept: application/json'
```

## Related

- [Writing a function](/functions/writing-functions) — the code that goes into a revision
- [Invocation](/functions/invocation) — run a function and read its status, result, and logs
- [REST API reference](/api/functions) — every field, request/response, and error code
- [Security and isolation](/functions/security) — why activation is gated