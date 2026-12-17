# Operating webhooks

:::warning Webhooks are BETA in Core 1.4.0
Webhooks ship in **Core 1.4.0** as **BETA**: Core sends no outbound webhooks until an operator creates a subscription, and delivery is **at-least-once** — a receiver may see a duplicate and ordering is not guaranteed; an HTTP 2xx means the endpoint accepted the request, not that it finished processing it. See the [Webhooks overview](/webhooks/).
:::

Webhook delivery is asynchronous, so it depends on the same background infrastructure as the
rest of Core's queued work. This page covers configuration, workers, retention, and upgrade
and rollback considerations for operators.

## Worker and scheduler requirements

- **Persistent queue workers** must be running to send deliveries. A delivery is persisted and
  dispatched to the queue; a worker picks it up and makes the HTTPS request.
- **The scheduler** must run for the webhook dispatch and prune commands below.
- On infrastructure where a long-running worker cannot stay up, deliveries will not be sent.
  See [Operations](/guide/operations) and [Scaling](/guide/scaling) for queue and worker
  setup.

Scheduled commands:

| Command | Schedule | Gated on |
| --- | --- | --- |
| `mozia:webhook-dispatch` | every minute | webhooks available **and** `dispatch_schedule` |
| `mozia:webhook-prune` | daily at 03:45 | the retention schedule |

## Configuration {#configuration}

All keys live under `webhooks` in `config/mozia.php`. Defaults are shown; most have an
environment-variable override.

| Key | Default | Purpose |
| --- | --- | --- |
| `available` | `true` | Master switch for the feature (`MOZIA_WEBHOOKS_AVAILABLE`) |
| `dispatch_schedule` | `true` | Whether the minutely dispatch command is scheduled |
| `history_retention_days` | `30` | Days of delivery history to keep before pruning |
| `max_attempts` | `8` | Maximum delivery attempts before `failed` |
| `base_backoff` | `15` (s) | Base retry backoff |
| `max_backoff` | `3600` (s) | Backoff ceiling |
| `max_retry_after` | `3600` (s) | Cap applied to a receiver's `Retry-After` |
| `connect_timeout` | `5` (s) | Connection timeout per attempt |
| `timeout` | `15` (s) | Total request timeout per attempt |
| `max_response_bytes` | `2048` | Bytes of the receiver response kept as `response_summary` |
| `max_payload_bytes` | `1048576` | Maximum outbound payload size |
| `replay_window_seconds` | `300` | Timestamp replay window receivers should enforce |
| `allowed_schemes` | `["https"]` | Permitted URL schemes |
| `allowed_ports` | `[443]` | Permitted destination ports |
| `allow_private` | `false` | **Operator-only:** permit private destinations |
| `allow_destinations` | — | **Operator-only:** explicit CIDR/host allowlist |

`allow_private` and `allow_destinations` widen the SSRF surface and are **operator-only** —
never per-subscription or user-settable ([Security](/webhooks/security#operator-escape-hatches-not-user-settable)).

### Disabling the feature

Set `available` to `false` (via `MOZIA_WEBHOOKS_AVAILABLE`) to turn the feature off. With it
off, the dispatch command does not run and deliveries are not sent.

## Retention {#retention}

Delivery history is kept for `history_retention_days` (default **30**) and then pruned by the
daily `mozia:webhook-prune` command. Tune the window to your audit and storage needs. Pruning
removes old delivery records; it does not remove subscriptions.

## Upgrade and rollback considerations

Webhooks ship in **Core 1.4.0** as **BETA** and are disabled until an operator creates a
subscription. Upgrading from Core 1.3.0 adds the webhook tables and scheduled commands; the
notes below apply when you enable webhooks.

- **Upgrade.** Webhooks introduce new tables and scheduled commands. After upgrading, ensure
  your queue workers and scheduler are running so deliveries dispatch and history prunes.
  Review the configuration keys above and set any environment overrides before enabling the
  feature in production.
- **Enabling gradually.** Leave `available` off until workers and the scheduler are confirmed
  running, then enable it. Start with a disabled subscription or a
  [test delivery](/api/webhooks#test-a-subscription) to validate your receiver end to end
  before enabling live traffic.
- **Rollback.** If you need to stop webhook delivery quickly, set `available` to `false` (or
  disable individual subscriptions) rather than rolling back the whole server. Downgrading Core
  across a schema change is a destructive operation in general; follow the project's
  [backup and restore](/guide/backup-restore) and
  [upgrade guidance](/guide/compatibility) and take a backup first.
- **Secrets survive config changes.** Signing secrets are stored encrypted with the
  application key. Keep `APP_KEY` stable across a rollout; losing or rotating it makes stored
  secrets unreadable, which would require rotating each subscription's secret.

## Related

- [Delivery and retries](/webhooks/delivery) — how the backoff keys are applied
- [Security](/webhooks/security) — the SSRF keys and escape hatches
- [Troubleshooting](/webhooks/troubleshooting)
- [Operations](/guide/operations) · [Scaling](/guide/scaling) · [Compatibility](/guide/compatibility)
