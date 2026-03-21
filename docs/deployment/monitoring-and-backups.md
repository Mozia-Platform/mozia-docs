# Monitoring and Backups

This page defines the minimum operational baseline for running Mozia as a hosted platform.

## Minimum monitoring stack

Mozia hosted environments should monitor at least:

- **application errors** via Sentry
- **queue health** via worker logs and queue-depth checks
- **Redis health** via memory, connection, and eviction metrics
- **PostgreSQL health** via CPU, storage, connection count, slow queries, and replica or backup status
- **HTTP performance** via request rate, error rate, and p95 latency
- **realtime health** via active connections, subscription counts, and broadcast backlog
- **storage usage** via object storage size and upload failure rate

## Recommended metrics

Track these metrics in staging and production:

- request rate
- error rate
- p95 latency
- queue depth
- failed jobs
- realtime connections
- realtime subscriptions
- Redis memory usage
- PostgreSQL storage growth
- object storage usage

## Sentry

Mozia already exposes Sentry config hooks.

Use:

- `SENTRY_LARAVEL_DSN`
- `SENTRY_ENVIRONMENT`
- `SENTRY_TRACES_SAMPLE_RATE`

If the Sentry Laravel package is installed in the hosted runtime, exceptions will be forwarded automatically through the existing integration hook.

## Queue monitoring

Mozia includes Horizon configuration, but the OSS core does not currently bundle the Horizon package by default.

For hosted environments:

- either install and operate Horizon explicitly
- or expose queue depth, failed jobs, and worker restart metrics through your hosting provider or process manager

At minimum, operators should monitor:

- default queue backlog
- realtime queue backlog
- failed jobs count
- worker restart frequency

## Realtime monitoring

For hosted realtime, monitor:

- active websocket connections
- subscription count per app and per collection
- broadcast queue depth
- heartbeat expiry rate
- reconnect spikes

## Alerting baseline

Set alerts for:

- elevated 5xx rate
- p95 latency regression
- queue backlog growth
- worker crash loops
- Redis memory pressure
- PostgreSQL storage or connection exhaustion
- failed backups

## Backup policy

Mozia hosted deployments should operate at least:

- **daily PostgreSQL backups**
- **daily object storage backups or bucket-level retention/versioning**

Recommended policy:

- PostgreSQL daily snapshot with tested restore path
- 7-day minimum retention for early beta
- object storage versioning or scheduled replication
- restore drill at least once before opening private beta

## Operational checklist

Before hosted beta:

- Sentry receiving real staging exceptions
- queue backlog visible to operators
- Redis and PostgreSQL metrics visible in dashboards
- daily DB backup confirmed
- object storage retention or backup confirmed
- at least one restore rehearsal completed
