# Operating Lifecycle Hooks

:::warning Lifecycle Hooks are BETA in Core 1.5.0
Lifecycle Hooks ship in **Core 1.5.0** as **BETA**: the feature is inert until an operator
creates an **active** hook, a **before** hook that cannot be satisfied **fails the write closed**,
and **after** hooks are delivered **at-least-once** — deduplicate on `Mozia-Hook-Correlation-Id`.
See the [Lifecycle Hooks overview](/lifecycle-hooks/).
:::

Before hooks run synchronously on the request path; after hooks are dispatched asynchronously by
the same background infrastructure as the rest of Core's queued work. This page covers
configuration, workers, retention, and upgrade and rollback considerations for operators.

## Worker and scheduler requirements

- **Before hooks need no worker.** They run inline on the write request, bounded by a short
  timeout. They do, however, add synchronous latency to every matching write.
- **After hooks need persistent queue workers.** A delivery is persisted inside the write's
  transaction and dispatched to the queue; a worker picks it up and makes the HTTPS request.
- **The scheduler** must run for the after-hook dispatch and prune commands below.
- On infrastructure where a long-running worker cannot stay up, after hooks will not be sent;
  before hooks still run. See [Operations](/guide/operations) and [Scaling](/guide/scaling) for
  queue and worker setup.

Scheduled commands (they mirror the [webhooks dispatch and prune commands](/webhooks/operations#worker-and-scheduler-requirements)):

| Command | Schedule | Gated on |
| --- | --- | --- |
| lifecycle-hook dispatch | every minute | the feature available **and** `after.dispatch_schedule` |
| lifecycle-hook prune | daily | the retention schedule |

## Configuration {#configuration}

All keys live under `lifecycle_hooks` in `config/mozia.php`. Defaults are shown; most have an
environment-variable override. The **SSRF keys are reused from `webhooks`** — there is no separate
SSRF surface to configure.

### Before hooks (synchronous, on the request path)

| Key | Default | Env | Purpose |
| --- | --- | --- | --- |
| `before.connect_timeout` | `3` (s) | `MOZIA_LIFECYCLE_BEFORE_CONNECT_TIMEOUT` | Connection timeout — short, on the request path |
| `before.timeout` | `5` (s) | `MOZIA_LIFECYCLE_BEFORE_TIMEOUT` | Total request timeout |
| `before.max_response_bytes` | `65536` | `MOZIA_LIFECYCLE_BEFORE_MAX_RESPONSE_BYTES` | Max decision/transform body read |
| `before.max_hooks_per_write` | `10` | `MOZIA_LIFECYCLE_MAX_HOOKS_PER_WRITE` | Bound on the before-hook chain length per write |
| `before.max_depth` | `3` | `MOZIA_LIFECYCLE_MAX_DEPTH` | Recursion guard; a write at this depth is blocked |

### After hooks (asynchronous worker — mirrors webhooks)

| Key | Default | Env | Purpose |
| --- | --- | --- | --- |
| `after.max_attempts` | `8` | `MOZIA_LIFECYCLE_AFTER_MAX_ATTEMPTS` | Maximum delivery attempts before `failed` |
| `after.base_backoff` | `15` (s) | `MOZIA_LIFECYCLE_AFTER_BASE_BACKOFF` | Base retry backoff |
| `after.max_backoff` | `3600` (s) | `MOZIA_LIFECYCLE_AFTER_MAX_BACKOFF` | Backoff ceiling |
| `after.connect_timeout` | `5` (s) | `MOZIA_LIFECYCLE_AFTER_CONNECT_TIMEOUT` | Connection timeout per attempt |
| `after.timeout` | `15` (s) | `MOZIA_LIFECYCLE_AFTER_TIMEOUT` | Total request timeout per attempt |
| `after.dispatch_schedule` | `true` | `MOZIA_LIFECYCLE_AFTER_DISPATCH_SCHEDULE` | Whether the minutely dispatch command is scheduled |

### Feature and retention

| Key | Default | Env | Purpose |
| --- | --- | --- | --- |
| `available` | `true` | `MOZIA_LIFECYCLE_HOOKS_AVAILABLE` | Master switch; the feature is inert until an active hook exists |
| `history_retention_days` | `30` | `MOZIA_LIFECYCLE_HISTORY_RETENTION_DAYS` | Days of execution history to keep before pruning |

### SSRF (reused from `webhooks`)

The destination policy — `allowed_schemes`, `allowed_ports`, `allow_private`,
`allow_destinations` — is **read from `config('mozia.webhooks')`**. The same
`SafeCurlWebhookTransport` and `IpAddressPolicy` instances serve both features, so configure the
SSRF policy once under `webhooks` ([Webhooks → operations](/webhooks/operations#configuration)).
`allow_private` and `allow_destinations` are **operator-only** and widen the SSRF surface for both
features ([Security](/lifecycle-hooks/security#operator-escape-hatches-not-user-settable)).

### Disabling the feature

Set `available` to `false` (via `MOZIA_LIFECYCLE_HOOKS_AVAILABLE`) to turn the feature off
globally. With it off, no before hook runs, no after hook dispatches, and every write takes the
existing path. A `lifecycle_hooks.manage` call that needs the feature then answers
`503 LIFECYCLE_HOOKS_UNAVAILABLE`.

## Retention {#retention}

Execution history is kept for `history_retention_days` (default **30**) and then pruned by the
daily lifecycle-hook prune command. Tune the window to your audit and storage needs. Pruning
removes old execution and delivery records; it does not remove hooks.

## Upgrade and rollback considerations

Lifecycle Hooks ship in **Core 1.5.0** as **BETA**. The upgrade from Core 1.4.0 is **additive**.

:::tip Upgrade note (1.4.0 → 1.5.0)
Upgrading from Core 1.4.0 to 1.5.0 is **additive**: it adds **three new tables**
(`lifecycle_hooks`, `lifecycle_hook_executions`, `lifecycle_hook_deliveries`) and the after-hook
dispatch and prune commands. Nothing existing is altered — the Webhooks, Push, and record-write
paths are unchanged, and **Cloud Code stays disabled**. The feature is **inert until you create an
active hook**: until then, writes take the byte-for-byte existing path. **Rollback drops the three
new tables** and the data in them, which is destructive — **take a backup first**.
:::

- **Upgrade.** After upgrading, ensure your queue workers and scheduler are running so after
  hooks dispatch and history prunes. Review the configuration keys above and set any environment
  overrides before creating a hook in production. Because the SSRF policy is shared with webhooks,
  it is already in effect if you run webhooks.
- **Enabling gradually.** Create a hook with `active: false` first, or use a
  [test request](/api/lifecycle-hooks#test-a-hook) to validate your receiver end to end before it
  gates live writes. Remember that an active **before** hook fails writes closed if its receiver
  is unavailable, so confirm the receiver before activating.
- **Rollback.** To stop lifecycle hooks quickly without a schema change, set `available` to
  `false` (or deactivate individual hooks) rather than rolling back the server. Downgrading Core
  across a schema change is destructive in general; follow the project's
  [backup and restore](/guide/backup-restore) and [upgrade guidance](/guide/compatibility) and
  take a backup first. A rollback that drops the three lifecycle-hook tables permanently removes
  the hooks and their history.
- **Secrets survive config changes.** Signing secrets are stored encrypted with the application
  key. Keep `APP_KEY` stable across a rollout; losing or rotating it makes stored secrets
  unreadable, which would require rotating each hook's secret.

## Related

- [Before vs after semantics](/lifecycle-hooks/semantics) — how the timeout, retry, and depth keys apply
- [Security](/lifecycle-hooks/security) — the shared SSRF keys and escape hatches
- [Troubleshooting](/lifecycle-hooks/troubleshooting)
- [Operations](/guide/operations) · [Scaling](/guide/scaling) · [Compatibility](/guide/compatibility)
