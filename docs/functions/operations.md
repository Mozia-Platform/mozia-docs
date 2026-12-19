# Operating the Functions Runtime

:::warning Functions Runtime is BETA and off by default
The Functions Runtime is a **BETA** subsystem in **Core 1.6.0**. It is
**disabled by default** (`MOZIA_FUNCTIONS_AVAILABLE=false`) and **fail-closed**. See the
[Functions Runtime overview](/functions/).
:::

This page covers enabling the runtime, choosing an isolation provider, running the worker and the
dispatch reconciler, configuration, and upgrade considerations.

## Enabling the runtime

The runtime does nothing until you set `MOZIA_FUNCTIONS_AVAILABLE=true`. Even then it is
**fail-closed**: unless a hostile-code-safe provider is healthy — or you take the two explicit
opt-ins for the unsafe provider — activation is blocked and every invocation is `rejected`.

## Choosing a provider

| Provider | `isHostileCodeSafe()` | Requires | Use for |
| --- | --- | --- | --- |
| `gvisor-container` | **true** | **Linux + gVisor (`runsc`)**, Docker | Untrusted / multi-tenant code in production |
| `deno-subprocess` | **false** | The Deno binary (works on macOS) | **Trusted** code, local development, qualification |

- For **production** with untrusted code, run Core on **Linux with gVisor** and set
  `MOZIA_FUNCTIONS_PROVIDER=gvisor-container`, leaving `require_hardened_isolation=true`.
- For **trusted code** or local development, you may run `deno-subprocess`, but only by setting
  **both** `MOZIA_FUNCTIONS_REQUIRE_HARDENED_ISOLATION=false` **and**
  `MOZIA_FUNCTIONS_ALLOW_UNSAFE_PROVIDER=true`. These are logged at boot.

::: danger Platform limitation
Full hostile-code isolation (gVisor/`runsc`, Firecracker) **requires a Linux host** with the
runtime installed. On macOS the `gvisor-container` provider cannot run end-to-end; its command
construction is unit-tested, but containment must be qualified on a Linux host. Core does **not**
fall back to an unsafe provider silently. See
[Security and isolation → the honest platform limitation](/functions/security#the-honest-platform-limitation).
:::

## Worker and scheduler requirements {#worker-and-scheduler-requirements}

- **Sync invocations need no worker.** They run inline on the request path, bounded by the wall-clock
  budget, and add latency to the caller. Code still runs out-of-process via the provider.
- **Async invocations need persistent queue workers.** The controller inserts a `function_invocations`
  row inside a transaction and dispatches `RunFunctionInvocationJob` on commit; a worker claims the
  row (fenced atomic update, stale claim timeout) and runs it through the provider.
- **The scheduler** must run for the dispatch reconciler, which re-dispatches due or abandoned rows.

| Command | Schedule | Gated on |
| --- | --- | --- |
| `mozia:function-invoke-dispatch` | every minute | the feature available **and** `functions.dispatch_schedule` |
| `mozia:function-prune-sandboxes` | every 5 minutes | the feature available **and** `functions.dispatch_schedule` |

`mozia:function-prune-sandboxes` reclaims sandbox containers and staging directories left behind by a
worker that crashed mid-execution (orphan recovery). Its grace window is floored to the longest
possible execution, so it never removes a sandbox that is still legitimately running.

On infrastructure where a long-running worker cannot stay up, async invocations will not run; sync
invocations still do. See [Operations](/guide/operations) and [Scaling](/guide/scaling) for queue
and worker setup.

## Configuration {#configuration}

All keys live under `functions` in `config/mozia.php`. Defaults are shown; most have an environment
override.

| Key | Default | Env | Purpose |
| --- | --- | --- | --- |
| `available` | `false` | `MOZIA_FUNCTIONS_AVAILABLE` | Master switch (BETA: off by default) |
| `require_hardened_isolation` | `true` | `MOZIA_FUNCTIONS_REQUIRE_HARDENED_ISOLATION` | Require a hostile-code-safe provider (opt-in #1 to disable) |
| `allow_unsafe_provider` | `false` | `MOZIA_FUNCTIONS_ALLOW_UNSAFE_PROVIDER` | Permit the unsafe provider (opt-in #2) |
| `provider` | `deno-subprocess` | `MOZIA_FUNCTIONS_PROVIDER` | `deno-subprocess` or `gvisor-container` |
| `deno_binary` | `deno` | `MOZIA_FUNCTIONS_DENO_BINARY` | Path to the Deno binary |
| `max_depth` | `3` | `MOZIA_FUNCTIONS_MAX_DEPTH` | Recursion guard; an invocation at this depth is `rejected` |
| `default_timeout_ms` | `5000` | — | Default per-function wall-clock budget |
| `max_timeout_ms` | `60000` | — | Ceiling for `timeout_ms` |
| `default_memory_mb` | `128` | — | Default memory cap |
| `max_memory_mb` | `512` | — | Ceiling for `memory_mb` |
| `max_output_bytes` | `262144` | — | Bound on a returned result (256 KiB) |
| `max_log_bytes` | `65536` | — | Bound on captured logs (64 KiB) |
| `mozia_token_ttl` | `120` | — | TTL (seconds) of the scoped Core-access token minted for `allow_net` functions (audit; the broker is the channel) |
| `max_broker_calls` | `200` | `MOZIA_FUNCTIONS_MAX_BROKER_CALLS` | Per-invocation ceiling on `context.mozia` (Core broker) calls |
| `max_depth` | `3` | `MOZIA_FUNCTIONS_MAX_DEPTH` | Recursion bound for lifecycle→function and function→write→hook→function |
| `dispatch_schedule` | `true` | `MOZIA_FUNCTIONS_DISPATCH_SCHEDULE` | Whether the minutely dispatch reconciler is scheduled |

### Disabling the feature

Set `available` to `false` (via `MOZIA_FUNCTIONS_AVAILABLE`) to turn the runtime off globally. With
it off, no invocation runs and no dispatch happens; a `functions.manage` call that needs the feature
answers `503 FUNCTIONS_UNAVAILABLE`. To stop a single function without a config change, deactivate
it.

## Upgrade and rollback considerations

The Functions Runtime is a **BETA** subsystem in **Core 1.6.0**. The upgrade
from Core 1.5.0 is **additive**.

:::tip Upgrade note (1.5.0 → 1.6.0)
Upgrading from Core 1.5.0 is **additive**: it adds **four new tables** (`functions`,
`function_revisions`, `function_secrets`, `function_invocations`), the `functions.*` capabilities,
the `RunFunctionInvocationJob` worker, and the `mozia:function-invoke-dispatch` reconciler. Nothing
existing is altered — Lifecycle Hooks, Webhooks, Push, and the record-write paths are unchanged, and
the legacy in-process **Cloud Code stays disabled** (`503 CLOUD_CODE_DISABLED`). The runtime is
**off and fail-closed by default**. **Rollback drops the four new tables** and their data, which is
destructive — **take a backup first**.
:::

- **Upgrade.** After upgrading, keep the runtime off until you have an isolation provider ready.
  Choose a provider, confirm the Deno binary (and, for `gvisor-container`, Linux + `runsc`), and run
  your queue workers and scheduler so async invocations dispatch.
- **Enable gradually.** Create a function and deploy a revision while leaving it inactive, or invoke
  it synchronously from a server key before wiring it into a lifecycle hook.
- **Rollback.** To stop the runtime quickly without a schema change, set `available` to `false` (or
  deactivate individual functions) rather than downgrading Core. A rollback that drops the four
  tables permanently removes functions, revisions, secrets, and history — follow the project's
  [backup and restore](/guide/backup-restore) and [upgrade guidance](/guide/compatibility) and take
  a backup first.
- **Secrets survive config changes.** Secrets are encrypted with the application key. Keep `APP_KEY`
  stable across a rollout; losing or rotating it makes stored secrets unreadable.

## Qualification matrix

The runtime is qualified against the same engine and PHP matrix as the rest of Core —
PostgreSQL 16, MySQL 8.4, MariaDB 10.11, MariaDB 11.4 × PHP 8.2 and 8.4 — covering control-plane
CRUD, revisions, secrets, authorization and cross-app isolation, the fail-closed gate, limits
(timeout / memory / output / pids) via the `deno-subprocess` provider, default-deny network, secret
non-exposure and redaction, worker claim-fencing and abandoned recovery, duplicate semantics, and a
1.5.0 → 1.6.0 upgrade replay. The `gvisor-container` provider's **hostile-code containment** must be
qualified by the operator or CI on a **Linux host** ([platform limitation](/functions/security#the-honest-platform-limitation)).

## Related

- [Security and isolation](/functions/security) — providers, the gate, and the platform limitation
- [Invocation](/functions/invocation) — sync vs async, the worker, and duplicate semantics
- [Troubleshooting](/functions/troubleshooting)
- [Operations](/guide/operations) · [Scaling](/guide/scaling) · [Compatibility](/guide/compatibility)