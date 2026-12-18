# Troubleshooting the Functions Runtime

:::warning Functions Runtime is BETA and off by default
The Functions Runtime is a **BETA** subsystem on the **Core 1.6.0** branch (unreleased). It is
**disabled by default** (`MOZIA_FUNCTIONS_AVAILABLE=false`) and **fail-closed**. See the
[Functions Runtime overview](/functions/).
:::

## A manage call answers `503 FUNCTIONS_UNAVAILABLE`

The runtime is off. Set `MOZIA_FUNCTIONS_AVAILABLE=true` and restart. The feature is
disabled by default ([Operations](/functions/operations#enabling-the-runtime)).

## Activation or invocation is `rejected` with `FUNCTIONS_ISOLATION_UNAVAILABLE`

No **hostile-code-safe** isolation provider is available and healthy, and you have not taken the two
opt-ins. This is the **fail-closed** gate working as designed. Either:

- run a safe provider — `MOZIA_FUNCTIONS_PROVIDER=gvisor-container` on **Linux with gVisor** — and
  keep `require_hardened_isolation=true`; or
- for **trusted** code only, set **both** `MOZIA_FUNCTIONS_REQUIRE_HARDENED_ISOLATION=false` **and**
  `MOZIA_FUNCTIONS_ALLOW_UNSAFE_PROVIDER=true`.

See [Security and isolation](/functions/security#fail-closed-the-isolation-gate).

## The provider health check fails

- `deno-subprocess`: the Deno binary is missing or not on `PATH`. Install Deno or set
  `MOZIA_FUNCTIONS_DENO_BINARY` to its full path.
- `gvisor-container`: Docker or the `runsc` runtime is missing, or you are not on Linux. gVisor
  cannot run on macOS ([platform limitation](/functions/security#the-honest-platform-limitation)).

## An async invocation stays `queued`

The worker or scheduler is not running. Async invocations need a persistent queue worker **and** the
`mozia:function-invoke-dispatch` reconciler. Confirm both are up and that
`functions.dispatch_schedule` is on ([Operations](/functions/operations#worker-and-scheduler-requirements)).
Sync invocations do not need a worker.

## An invocation is `timeout` or `oom`

- `timeout`: the function exceeded `timeout_ms`. Optimise the function or raise `timeout_ms` up to
  the operator ceiling (`max_timeout_ms`, default 60000).
- `oom`: the function exceeded `memory_mb`. Reduce memory use or raise `memory_mb` up to
  `max_memory_mb` (default 512).

## The same invocation ran twice

Expected: async execution is **at-least-once**, not exactly-once. A worker that dies mid-run has its
row reclaimed and re-run. Make the function idempotent and deduplicate on `context.correlationId`
([Invocation](/functions/invocation#at-least-once-not-exactly-once)).

## `result` or `logs` are cut off (`truncated: true`)

The result exceeded `functions.max_output_bytes` (256 KiB) or the logs exceeded
`functions.max_log_bytes` (64 KiB). Return a compact value and log less.

## A function cannot reach the network

By default a function has **no** network. To let it reach the **Core API host** (and only that),
set [`allow_net=true`](/functions/managing-functions#network-and-core-access); Core then injects a
short-lived scoped `MOZIA_TOKEN` and `context.mozia`. Arbitrary outbound network is never allowed.

## A function cannot read an env value or secret

Only names listed in the function's `allow_env` are passed to the sandbox. Add the name to
`allow_env`, then read it from `context.env` / `context.secrets` or the environment. Secrets are
**write-only** via the API — you cannot read one back to check it; re-set it if unsure
([Managing functions](/functions/managing-functions#secrets)).

## An invocation is `rejected` at depth

The recursion guard tripped: the invocation's `depth` reached `functions.max_depth` (default 3).
A function cannot trigger an unbounded chain of further invocations
([Invocation](/functions/invocation#recursion-depth-guard)).

## An app user gets `403` invoking a function

An app-user session may invoke a function **only** if the function lists `app_user` in its
`invoke_auth` **and** the caller is authenticated. There is no public invocation path. Add
`app_user` to the function's `invoke_auth` if that is intended
([authorization](/api/functions#authorization)).

## A Cloud Code call still answers `503 CLOUD_CODE_DISABLED`

That is the **legacy in-process Cloud Code**, which stays disabled and is unrelated to the Functions
Runtime. The new runtime has its own routes under `/apps/{app}/functions`
([Not included](/guide/not-included#cloud-code-functions-and-hooks)).

## Related

- [Security and isolation](/functions/security) · [Operations](/functions/operations) ·
  [Invocation](/functions/invocation)
- [REST API reference](/api/functions) · [Errors](/api/errors)