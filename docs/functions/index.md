# Functions Runtime

The Functions Runtime lets you deploy small units of **JavaScript** to your own Mozia Core and
run them **out-of-process**, inside a sandbox, in response to an API call, a dashboard action, or
a lifecycle hook. Core builds the sandbox command, enforces a wall-clock timeout, and reads a
bounded result — it **never** `eval`s or interprets your code in the Laravel/API process.

:::warning Functions Runtime is BETA and off by default
The Functions Runtime is a **BETA** subsystem on the **Core 1.6.0** branch (unreleased). It is
**disabled by default** (`MOZIA_FUNCTIONS_AVAILABLE=false`) and **fail-closed**: without a
configured, healthy, **hostile-code-safe** isolation provider it **refuses to execute** — no
function code runs, and activation and invocation short-circuit to `FUNCTIONS_ISOLATION_UNAVAILABLE`.
See [Security and isolation](/functions/security) for exactly what "safe" means here.
:::

::: danger This is not the legacy Cloud Code
The Functions Runtime is a **new, out-of-process** execution subsystem. It is **separate** from the
legacy **in-process** Cloud Code (`cloud_functions` / `cloud_hooks`), which remains **disabled** —
creating, activating, or invoking a Cloud Code function or hook still answers
`503 CLOUD_CODE_DISABLED` ([Not included](/guide/not-included#cloud-code-functions-and-hooks)). The
new runtime **replaces** that disabled in-process model with **out-of-process isolation**: it has
its own tables, routes, capabilities, worker, config, and enable gate, and Core never runs your
code inside its own process. The old Cloud Code status does not change in either direction.
:::

## What the Functions Runtime is for

A function is a single JavaScript entry module you deploy to an app. Core runs it in a sandboxed
subprocess with **no network, no filesystem, and no environment access by default**, passes it an
input and a context, and captures its return value and logs. Typical uses:

- **Transform or compute on demand** — call a function synchronously from a server key and get a
  bounded JSON result back.
- **React to a record change** — an [after lifecycle hook](/lifecycle-hooks/semantics) can trigger
  an **async** function invocation, fully decoupled from the write.
- **Integrate with Core** — a function that opts into `allow_net` reaches **its own app's records**
  through an in-process broker (`context.mozia.records.*`) over the sandbox's stdio — scoped to
  `records.read` / `records.write`, with no network.

:::info Not in 1.6.0 BETA
A **synchronous before-hook → function** (validate/reject a write inline) is **deferred** in 1.6.0:
lifecycle→function is wired for **after-events only**. Raw internet egress from a function is also not
offered in 1.6.0.
:::

Core orchestrates the sandbox; your JavaScript runs inside it. Core never interprets your source.

## How it fits together

```mermaid
flowchart LR
  A[Invoke: API / dashboard / lifecycle hook] --> G{Isolation gate}
  G -->|no safe provider| R[rejected: FUNCTIONS_ISOLATION_UNAVAILABLE]
  G -->|safe provider ready| M{sync or async?}
  M -->|sync| S[Run inline via provider]
  M -->|async| Q[(function_invocations row: queued)]
  Q --> W[RunFunctionInvocationJob worker]
  W --> P[Isolation provider: sandboxed subprocess]
  S --> P
  P --> O[Bounded result + redacted logs]
```

- **Functions are managed** through a **privileged server API-key** surface (capabilities
  `functions.read` / `functions.manage` / `functions.invoke`) or an authorized **dashboard
  session** — never from a client app. See the [REST API reference](/api/functions).
- **Code runs out-of-process** in an isolation provider. The PHP worker only *orchestrates* the
  sandbox: it builds the command, enforces the timeout, and reads bounded output
  ([Security and isolation](/functions/security)).
- **Revisions are immutable.** Deploying code creates a new, content-addressed revision with a
  SHA-256 `digest`; you activate a specific revision ([Managing functions](/functions/managing-functions)).
- **Secrets are write-only.** Env and secrets are injected into the sandbox as environment
  variables; secrets are never returned by the API and are redacted from logs and output.
- **Invocation is at-least-once, not exactly-once.** An async invocation may run more than once;
  deduplicate on `correlation_id` ([Invocation](/functions/invocation)).

## Inert and fail-closed until you turn it on

The Functions Runtime adds **zero overhead** to Core until you enable it. When
`config('mozia.functions.available')` is off (the default), every management call that needs the
feature answers `503 FUNCTIONS_UNAVAILABLE` and nothing runs. Even when enabled, the runtime is
**fail-closed**: unless a configured provider reports it is **hostile-code-safe** and healthy — or
you take two explicit opt-ins to run the unsafe provider for trusted code — activation is blocked
and every invocation is `rejected`. This preserves Core's "no uploaded code runs" posture by
default. See [Security and isolation](/functions/security).

## The server/client boundary

Managing and invoking functions is a **server-side** operation. It requires a server API key with
the matching `functions.*` capability, or a dashboard session with the matching app ability. A
public app key or an app-user session holds none of these — and an app-user session may invoke a
function **only** if the function opts into `app_user` **and** the caller is an authenticated app
user. There is **never** a public, unauthenticated invocation path. The client SDKs do not manage
or invoke functions — the same boundary as webhooks and lifecycle hooks.

## Where to go next

- [Getting started](/functions/getting-started) — enable the runtime, deploy your first function, invoke it
- [Writing a function](/functions/writing-functions) — the JavaScript contract: input, context, logs, result
- [Managing functions](/functions/managing-functions) — revisions, activation, env and secrets, limits, auth
- [Invocation](/functions/invocation) — sync vs async, at-least-once, status, logs, history, recursion depth
- [REST API reference](/api/functions) — every operation, request/response, capabilities, and error codes
- [Security and isolation](/functions/security) — the provider model, fail-closed, and the honest platform limitation
- [Operations](/functions/operations) — configuration, choosing a provider, the worker and reconciler, upgrade
- [Troubleshooting](/functions/troubleshooting)
