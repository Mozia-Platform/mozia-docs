# Operating push

Push is asynchronous and depends on a running queue and scheduler. This guide covers what
your deployment must provide, how deliveries are processed and recovered, what retry and
ambiguous outcomes mean, and how to rotate credentials and troubleshoot.

::: warning Push is BETA in Core 1.3.0 — disabled by default
Push processing is **released in Core 1.3.0**, where push is **Beta / experimental** and
**disabled by default**. In Core 1.2.0 and earlier there is nothing to operate: sending
answers `501 PUSH_UNAVAILABLE`. Even in 1.3.0, real-device delivery is not independently
verified and push is not production-stable.
:::

## Queue and persistent workers

A send is **persisted** and **dispatched to Mozia's queue**; the actual provider calls
happen in a **worker**, not in the request. You must run **persistent queue workers**
(for example `php artisan queue:work` kept alive by a process supervisor) for push to be
processed at all. Without a running worker, sends pile up `queued` and nothing is
delivered.

- Configure a durable queue connection (database or Redis), not the `sync` driver.
- Run the worker under a supervisor so it restarts on crash or deploy.
- See the general [Deployment](/guide/deployment), [Scaling](/guide/scaling) and
  [Operations](/guide/operations) guides for how Mozia runs queues and schedulers; push
  uses the same machinery.

## Scheduling {#scheduling}

A send with `scheduled_at` (ISO 8601) is created `scheduled` and only dispatched to the
queue when its time arrives. That hand-off is driven by Mozia's scheduler (the Laravel
scheduler, typically a once-a-minute cron entry running `schedule:run`). **Both** a
running scheduler **and** running workers are required: the scheduler releases a scheduled
send to the queue, the workers deliver it. A scheduled send can be cancelled before it
runs ([cancel](/api/push#notifications-history-detail-cancel-retry)).

## Shared hosting caveat

Push requires a **long-running worker process** (and a scheduler). On hosting where you
cannot keep a persistent worker alive — much typical shared hosting — **push cannot be
processed**, and scheduled sends will not fire. Do not deploy push to such an environment
expecting delivery. If you cannot run a persistent worker, you cannot run push. This is a
hard requirement, not a tuning preference.

## How a delivery is processed

1. A send creates a notification plus one **delivery** per targeted installation, in
   `queued`.
2. A worker **claims** a delivery (`processing`) and calls the provider (FCM HTTP v1 or
   APNs) for that device's token.
3. The provider's response maps to a delivery status:
   - accepted → `provider_accepted` (terminal; **not** device delivery),
   - a temporary failure → `retry_pending` (will retry),
   - a permanent failure / exhausted retries → `failed` (terminal),
   - an **ambiguous** transport result → `outcome_unknown` (retried within bounds).

### Claim fencing and worker crashes

Workers claim deliveries so that two workers do not process the same delivery at once. If a
worker **crashes mid-attempt**, its claim must not strand the delivery forever. Core is
designed so that an abandoned, in-flight delivery can be **reclaimed** after its claim
lapses and processed by another worker, rather than being lost. This is the recovery path
for a worker that dies between claiming and reaching a terminal status.

### Durable reconciliation and abandoned-delivery recovery

Because deliveries and their statuses are **persisted**, the system can reconcile on
restart: deliveries left `processing` by a dead worker are recovered (reclaimed or
re-queued within bounds) so they reach a terminal status instead of hanging. Recovery is
**bounded** — it does not retry forever — and, because a reclaimed `outcome_unknown` may
already have been accepted by the provider, recovery **can cause a duplicate delivery**
(below).

## Retry behaviour

- `retry_pending` deliveries are retried at a later attempt time, up to a bounded number of
  attempts; exhausting them yields `failed`.
- A whole notification's failed deliveries can be retried with
  `POST /push/notifications/{id}/retry`.
- Retries are **bounded**. Core does not retry indefinitely.

## Ambiguous outcomes and possible duplicates {#ambiguous-outcomes-and-possible-duplicates}

An `outcome_unknown` status records a transport result Core could not interpret as a clear
accept or reject — for example a connection dropped after the request was sent. Core
retries such a delivery within bounds. If the provider had in fact already accepted the
original attempt, the retry results in the **same notification being delivered more than
once**.

::: warning No exactly-once / at-most-once guarantee
Core does **not** guarantee exactly-once or at-most-once end-to-end delivery, and
`provider_accepted` is **not** proof the device received or displayed anything. Duplicate
delivery is possible after an ambiguous outcome. Make payloads safe to receive more than
once (carry a stable id your client can de-duplicate on).
:::

## Worker-health indicator limitations

The dashboard's worker-health indicator ([Dashboard](/push/dashboard#delivery-history)) is
a **proxy** for whether workers are processing — it can lag, and it can misreport during
restarts, deploys or queue backlogs. A healthy reading does not prove any particular send
reached a device. Use it as a coarse signal and confirm with your process supervisor and
queue metrics.

## Rate limits

Delivery is bounded by **your** FCM and APNs quotas (bring your own credentials), and by
how many workers you run. Push does not grant extra provider capacity; provider-side
throttling surfaces as `retry_pending` and bounded retries. Size your workers to your
providers' limits, not above them.

## Retention

Notification and delivery history accumulates. Apply Mozia's data-retention configuration
to age out old push history alongside other data
([Operations → retention](/guide/operations#retention)). Nothing is purged until you
configure retention periods.

## Encryption-key and credential rotation {#rotation}

- **Provider credentials** are stored **write-only** and rotated by replacing them; see
  [Provider setup → rotation](/push/providers#rotation). Disable the old provider once the
  new one validates and sends succeed.
- **The application encryption key** protects stored provider credentials at rest. Rotating
  or losing that key affects the ability to decrypt stored credentials — follow the
  deployment's key-rotation procedure, and re-enter provider credentials if required after
  a key change. Treat a potentially exposed provider key as compromised and rotate it at
  the provider immediately.

## Backup

Push configuration and history live in the database (and nothing push-specific lives on the
file store), so Mozia's standard [backup and restore](/guide/backup-restore) captures
provider configurations, installations and notification history. Stored credentials are
encrypted with the application key — back up that key separately and securely, or a
restored database cannot use its stored credentials.

## Database compatibility

Push uses the same database as the rest of Core. Core 1.3.0's push schema was
qualified on every engine in Core's support matrix:

- **PostgreSQL 16**, **MySQL 8.4**, **MariaDB 10.11** and **MariaDB 11.4**, each on a
  supported runtime of **PHP 8.2 and PHP 8.4**.
- A **fresh install** of the push tables was verified on every engine in that matrix.
- The released **1.2.0 → 1.3.0 upgrade** was replayed and verified on **all four engines**:
  the migration that adds the push provider, notification and delivery tables and links
  installations to their app session applies cleanly on each.

### Rollback is destructive — back up first

A 1.3.0 → 1.2.0 rollback is **not** a lossless round-trip. Reversing the upgrade **removes
the new push tables and their data** — provider configurations, notifications and
deliveries — and drops the installation↔session link the upgrade added. Anything created
under 1.3.0 push is gone after a rollback.

- **Take a full database backup before applying the 1.3.0 upgrade**, and back up the
  application encryption key separately ([Backup](#backup)) so stored provider credentials
  remain usable after a restore.
- If you need the pre-upgrade state back, **restore from that backup** rather than relying
  on the downgrade to preserve push data — it does not.

## Troubleshooting {#troubleshooting}

| Symptom | Likely cause |
| --- | --- |
| Send returns `501 PUSH_UNAVAILABLE` | No enabled, configured provider matches the targets; or you are on a released Core where push is off |
| Sends stay `queued`, never `processing` | No worker running, or the `sync`/misconfigured queue driver |
| Scheduled sends never fire | Scheduler (`schedule:run`) not running, or workers down |
| Deliveries end `failed` | Stale/invalid device token, wrong APNs environment (sandbox vs. production), or expired provider credentials |
| Many `outcome_unknown` | Transport instability to the provider; expect bounded retries and possible duplicates |
| Duplicate notifications on a device | A reclaimed/retried `outcome_unknown` that was already accepted — expected under ambiguity; de-duplicate client-side |
| Worker-health looks bad after deploy | Indicator lag during restart; confirm with your supervisor and queue metrics |

## Related

- [Operations](/guide/operations) · [Deployment](/guide/deployment) ·
  [Scaling](/guide/scaling) · [Backup and restore](/guide/backup-restore)
- [REST API reference](/api/push) · [Security](/push/security)
