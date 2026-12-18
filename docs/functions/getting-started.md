# Getting started with the Functions Runtime

:::warning Functions Runtime is BETA and off by default
The Functions Runtime is a **BETA** subsystem on the **Core 1.6.0** branch (unreleased). It is
**disabled by default** (`MOZIA_FUNCTIONS_AVAILABLE=false`) and **fail-closed**: without a healthy,
hostile-code-safe isolation provider it **refuses to run**. See the
[Functions Runtime overview](/functions/).
:::

This page walks through enabling the runtime, deploying your first function, activating it, and
invoking it. Every call uses a **server API key** holding the `functions.manage` /
`functions.invoke` capability (or a dashboard session) — never a client app key.

## 0. Enable the runtime and an isolation provider

The runtime is off and fail-closed by default. You must enable it **and** make a hostile-code-safe
isolation provider available, or deliberately opt in to the unsafe provider for trusted code.

**Production (recommended) — hardened isolation on Linux:**

```bash
# config/mozia.php → functions, via environment
MOZIA_FUNCTIONS_AVAILABLE=true
MOZIA_FUNCTIONS_PROVIDER=gvisor-container     # hostile-code-safe; requires Linux + gVisor (runsc)
# require_hardened_isolation stays true (the default)
```

**Local / trusted code only — the unsafe `deno-subprocess` provider:**

```bash
MOZIA_FUNCTIONS_AVAILABLE=true
MOZIA_FUNCTIONS_PROVIDER=deno-subprocess
MOZIA_FUNCTIONS_REQUIRE_HARDENED_ISOLATION=false   # opt-in #1
MOZIA_FUNCTIONS_ALLOW_UNSAFE_PROVIDER=true          # opt-in #2
```

::: danger The unsafe provider is for trusted code only
`deno-subprocess` is **not** a hostile-code boundary. Use it only for code you trust, on your own
host. Both opt-ins are required and are logged at boot. See
[Security and isolation](/functions/security#the-two-providers).
:::

Make sure the Deno binary is installed and on `PATH` (or set `MOZIA_FUNCTIONS_DENO_BINARY`), and
for async invocations that a queue worker and the dispatch reconciler are running
([Operations](/functions/operations)).

## 1. Create a function

```bash
curl -s -X POST https://core.example.com/api/apps/1/functions \
  -H "X-Mozia-Api-Key: SERVER_KEY" \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"name":"order-total","runtime":"javascript",
       "description":"Compute an order total",
       "invoke_auth":["server"],"env":{"CURRENCY":"USD"},"allow_env":["CURRENCY"]}'
```

A new function is **inactive** — it runs nothing until you deploy a revision and activate it.

## 2. Deploy a revision

Deploy your JavaScript as an **immutable** revision. The response returns the revision number and a
SHA-256 `digest` of the exact bytes:

```bash
curl -s -X POST https://core.example.com/api/apps/1/functions/order-total/revisions \
  -H "X-Mozia-Api-Key: SERVER_KEY" \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"entrypoint":"main.js","source":"export default (input, ctx) => {\n  const items = input?.items ?? [];\n  const total = items.reduce((s, i) => s + i.price * (i.qty ?? 1), 0);\n  return { ok: true, currency: ctx.env.CURRENCY ?? \"USD\", total };\n};"}'
```

See [Writing a function](/functions/writing-functions) for the full handler contract.

## 3. Activate the revision

Activation is **gated**: if no hostile-code-safe provider is healthy and you have not taken the two
opt-ins, this call is refused with `FUNCTIONS_ISOLATION_UNAVAILABLE`.

```bash
curl -s -X POST https://core.example.com/api/apps/1/functions/order-total/activate \
  -H "X-Mozia-Api-Key: SERVER_KEY" \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"revision":1}'
```

## 4. Invoke it

Call it synchronously to get the result back:

```bash
curl -s -X POST https://core.example.com/api/apps/1/functions/order-total/invoke \
  -H "X-Mozia-Api-Key: SERVER_KEY" \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"mode":"sync","input":{"items":[{"price":9.99,"qty":2}]}}'
```

```json
{ "success": true, "data": {
  "id": 9001, "status": "succeeded", "duration_ms": 120,
  "correlation_id": "3f1c0b7e-0000-4a2b-9c1d-000000000000",
  "result": { "ok": true, "currency": "USD", "total": 19.98 },
  "logs": "", "truncated": false } }
```

Or enqueue it with `"mode":"async"` and poll
[`GET …/invocations/{id}`](/api/functions#show-invocation) for the result.

## 5. Confirm the outcome

Inspect the function's invocation history — status, result, logs, timing, and the `correlation_id`
that identifies each run:

```bash
curl -s "https://core.example.com/api/apps/1/functions/order-total/invocations?limit=25&skip=0" \
  -H "X-Mozia-Api-Key: SERVER_KEY" -H 'Accept: application/json'
```

## Requirements and caveats

- **Fail-closed.** With no safe provider (and no opt-in), activation and invocation are refused.
  This is intentional — [Security and isolation](/functions/security).
- **Async needs a worker.** Async invocations require a running queue worker and the
  `mozia:function-invoke-dispatch` reconciler ([Operations](/functions/operations#worker-and-scheduler-requirements)).
- **Be idempotent.** Async execution is at-least-once; deduplicate on `correlation_id`
  ([Invocation](/functions/invocation#at-least-once-not-exactly-once)).
- **No network or filesystem by default.** Enable [`allow_net`](/functions/managing-functions#network-and-core-access)
  only when a function needs to reach the Core API host.

## Next

- [Writing a function](/functions/writing-functions) — the handler, `context`, logs, and the result
- [Managing functions](/functions/managing-functions) — revisions, limits, env and secrets, `invoke_auth`
- [Invocation](/functions/invocation) — sync vs async, status, history, recursion depth
- [REST API reference](/api/functions) — every operation and error code