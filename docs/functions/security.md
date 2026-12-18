# Functions security and isolation

:::warning Functions Runtime is BETA and off by default
The Functions Runtime is a **BETA** subsystem on the **Core 1.6.0** branch (unreleased). It is
**disabled by default** (`MOZIA_FUNCTIONS_AVAILABLE=false`) and **fail-closed**: without a
configured, healthy, hostile-code-safe isolation provider it **refuses to execute**. See the
[Functions Runtime overview](/functions/).
:::

Running code someone deployed is a sensitive capability. The Functions Runtime is built around one
principle: **a separate process is not automatically a safe sandbox**. Isolation strength is an
explicit, declared property of each provider, never assumed — and when a safe provider is not
available, Core **refuses to run** rather than fall back to something weaker.

::: danger The runtime never runs code in the Core process
Core **never** `eval`s or interprets your function source. The PHP worker only *orchestrates* a
sandboxed subprocess: it builds the command, enforces a wall-clock timeout, and reads bounded
output. This is distinct from — and does not re-enable — the disabled in-process
[Cloud Code](/guide/not-included#cloud-code-functions-and-hooks), which still answers
`503 CLOUD_CODE_DISABLED`.
:::

## The runtime: JavaScript on Deno

Core 1.6.0 runs **one** language: **JavaScript/TypeScript on Deno**. Deno is a single static
binary with a capability permission model that is **default-deny** for network, filesystem,
environment, subprocess, FFI, and system access. It was chosen over Node + `vm2` (abandoned and
escape-prone) and over raw in-process V8 isolates (a weaker, in-process boundary). The dependency
model is deliberately **minimal**: a function is a single entry module plus any **vendored**
dependencies captured into the immutable revision artifact at deploy time. There is **no network
package installation at run time** — network is default-deny.

## The `IsolationProvider` contract

Every provider implements one interface, and the key method is `isHostileCodeSafe()` — a provider
must **declare** whether it can contain code that is actively trying to escape:

```
interface IsolationProvider {
    public function name(): string;                 // 'deno-subprocess' | 'gvisor-container' | ...
    public function isHostileCodeSafe(): bool;      // true only for a kernel-isolated sandbox
    public function healthCheck(): ProviderHealth;  // usable right now? (binary/runtime present)
    public function execute(ExecutionRequest $r): ExecutionResult;
}
```

An execution result carries a `status` — one of `succeeded`, `failed`, `timeout`, `oom`,
`rejected`, or `isolation_error` — along with the bounded `result`, redacted `logs`, duration, and
a `truncated` flag.

## The two providers

| | **`deno-subprocess`** (default) | **`gvisor-container`** |
| --- | --- | --- |
| `isHostileCodeSafe()` | **`false`** | **`true`** |
| Mechanism | `deno run` as a **non-root** subprocess, all permissions denied by default | `docker run --runtime=runsc` with a kernel-isolated gVisor sandbox |
| Network | `--deny-net`; `--allow-net=<host>` only when `allow_net` is set | `--network=none` by default; Core API host only when `allow_net` is set |
| Filesystem | `--deny-read --deny-write`, ephemeral artifact dir removed after | `--read-only` root, `--tmpfs /tmp` (`noexec,nosuid`), no host bind-mount |
| Limits | `--v8-flags=--max-old-space-size`, Symfony Process wall-clock SIGKILL, output cap | `--memory`, `--pids-limit`, `--cpus`, `--cap-drop=ALL`, `--security-opt=no-new-privileges`, seccomp |
| Safe for **hostile** code? | **No** — a kernel escape is not contained | **Yes** — kernel-isolated |
| Requires | Nothing beyond the Deno binary (works on macOS) | **Linux + gVisor (`runsc`)** |
| Use for | **Trusted** code / local development / qualification | Untrusted or multi-tenant code in production |

### `deno-subprocess` — strong defaults, but not a hostile-code boundary

The default provider runs `deno run` as a non-root subprocess with **every** permission denied —
`--deny-net --deny-read --deny-write --deny-env --deny-run --deny-ffi --deny-sys --no-prompt` — and
grants back **only** what the function explicitly declares (`--allow-net=<host>` when `allow_net`
is set, `--allow-env=<NAMES>` for its declared env and secrets). Memory is bounded with a V8 flag,
wall-clock time with a `SIGKILL` on expiry, and output is capped and marked `truncated` if
exceeded. It runs in an ephemeral artifact directory that is removed afterwards.

This is a genuinely useful boundary for code you **trust** — your own functions, on your own host,
in development, and for local qualification. But it is a **process boundary, not a kernel
boundary**: a kernel-level escape is not contained. **Do not run code you do not trust under the
`deno-subprocess` provider.**

### `gvisor-container` — hostile-code-safe, Linux only

The `gvisor-container` provider runs the sandbox inside **gVisor (`runsc`)**, a user-space kernel
that intercepts syscalls and isolates the guest from the host kernel. It drops all capabilities,
runs read-only with a locked-down tmpfs, uses `--network=none` by default, mounts **no** Docker
socket and **no** host path, and applies a seccomp profile. This is the provider to use for
**untrusted** or **multi-tenant** code. It requires a **Linux host with gVisor installed**.

A `FirecrackerMicroVmProvider` (microVM isolation) is documented as the strongest option but is
**design-only** in Core 1.6.0 — not implemented.

## Fail-closed: the isolation gate

The config flag `functions.require_hardened_isolation` defaults to **`true`**. On every activation
and every invocation, Core resolves the configured provider and checks it:

- If `require_hardened_isolation` is on **and** the provider is **not** hostile-code-safe (or fails
  its health check), Core **refuses**: activation is blocked, and any invocation short-circuits to
  status `rejected` with `errorCode` **`FUNCTIONS_ISOLATION_UNAVAILABLE`**. **No code runs.**
- To run the unsafe `deno-subprocess` provider — locally, or for trusted code — an operator must
  set **both** `functions.require_hardened_isolation=false` **and**
  `functions.allow_unsafe_provider=true`. These are **two explicit opt-ins**, logged at boot, so an
  unsafe configuration can never be reached by a single accidental flag.
- The default deployment (and the test environment) is **fail-closed**, which preserves Core's
  "no uploaded code runs" posture out of the box.

In other words: the runtime does nothing dangerous unless you deliberately, and visibly, tell it
to.

## The honest platform limitation

Full hostile-code isolation — gVisor/`runsc`, or Firecracker — **requires a Linux host** with the
runtime installed (and KVM for Firecracker). This is a **genuine platform limitation**, not a
configuration detail:

- On **macOS** (and any host without `runsc`), the `gvisor-container` provider **cannot run** its
  end-to-end sandbox. Its command construction is unit-tested, but its hostile-code containment
  must be qualified by the operator or CI **on a Linux host**.
- Core does **not** paper over this with an unsafe fallback. If you want hostile-code isolation,
  run Core on Linux with gVisor and keep `require_hardened_isolation=true`. If you are on macOS or
  another unsupported host, you can only run **trusted** code under the `deno-subprocess` provider,
  and only by taking the two explicit opt-ins above.

We state this plainly rather than overstate the guarantee: **the `deno-subprocess` provider is not
a hostile-code boundary, and full isolation needs a Linux/gVisor (or Firecracker) host.**

## Secrets and scoped Core access

- **Env and secrets** are injected into the sandbox as environment variables, and only the declared
  names are exposed (`--allow-env=<NAMES>`). Non-secret config lives in `env`; sensitive values live
  in `function_secrets`, which are **write-only**: never returned by the API, never logged, and
  redacted from output.
- **Scoped Core access via an in-process broker (no network).** When a function declares
  `allow_net=true`, it reaches **its own app's records** through `context.mozia` — an in-process
  broker carried over the sandbox's stdio, **not** the network (the sandbox stays `--deny-net` /
  `--network=none` under every provider). Core performs each call under a **non-master, app-scoped**
  identity limited to `records.read` / `records.write`; tenant isolation, record ACLs and field ACLs
  are preserved exactly as on the REST API. A short-lived scoped token (TTL
  `functions.mozia_token_ttl`, default **120s**) is still minted for audit — **not** the master key,
  **not** the database credentials — but the broker, not raw egress, is the channel. Broker calls are
  bounded per invocation (`functions.max_broker_calls`, default **200**). A function with Core access
  can, by design, read/modify its app's records and can deliberately return a secret it was given —
  granting Core access or a secret is a trust decision by the function's owner.

The gVisor provider drives the **local Docker socket** on the worker host (the default
`MOZIA_FUNCTIONS_DOCKER_BINARY=docker`). **Never expose the Docker daemon over an unsecured TCP
socket** (e.g. `tcp://0.0.0.0:2375`) to reach it — an unauthenticated Docker TCP endpoint is root-
equivalent on the host. Run the worker on the same host as dockerd, or use a TLS-mutual-authenticated
socket if a remote daemon is unavoidable.

## Authorization and tenant isolation

- Management requires the server capability `functions.manage` (or a dashboard manage ability);
  reads require `functions.read`; invocation requires `functions.invoke`. These are **new**
  capabilities, distinct from the legacy `cloud-code.*`.
- **Per-function invocation authz.** Each function's `invoke_auth` is a set drawn from `server`,
  `dashboard`, and `app_user`. An app-user session may invoke **only** if the function opts into
  `app_user`, the caller is an authenticated app user of the app, **and** the caller passes the
  per-function app-user access policy (`app_user_access`: null = any app user of the app, or an
  allow-list of app-user ids) — never unauthenticated, never public. The single invoke route runs
  under the app-user session stack, which also authenticates server/app keys (capability
  `functions.invoke`) and dashboard sessions.
- **Recursion guard.** Each invocation carries a `depth`; an invocation triggered from inside a
  running function carries `depth+1`. At `depth >= functions.max_depth` (default **3**) the
  invocation is `rejected`, so a function cannot recurse without bound.
- A function only ever sees and affects **its own app**.

## Related

- [Writing a function](/functions/writing-functions) — what your code can and cannot do
- [Operations](/functions/operations) — choosing a provider, enabling the runtime, config keys
- [REST API reference → authorization](/api/functions#authorization)
- [Platform security](/guide/security)