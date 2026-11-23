# Production Checklist

See also: [Self-Hosting](/deployment/self-hosting) and [Monitoring and Backups](/deployment/monitoring-and-backups). Core's [Deployment guide](https://github.com/Mozia-Platform/mozia-core/blob/main/docs-site/guide/deployment.md) is the reference.

Before going live, ensure:

## Infrastructure

| Item | Status | Notes |
|------|--------|-------|
| PostgreSQL 16 configured | ☐ | Dedicated database; MySQL, MariaDB and SQLite are not supported |
| Redis enabled | ☐ | For cache, queue, sessions |
| Queue worker (default) running | ☐ | `php artisan queue:work --queue=default` |
| Queue worker (realtime) running | ☐ | `php artisan queue:work --queue=realtime` |
| Scheduler running | ☐ | Separate scheduler process recommended |
| Websocket transport running | ☐ | Optional. Only needed if you install LiveQuery delivery over WebSockets |
| `php artisan mozia:deployment-check` clean | ☐ | Reports realtime, storage, registration and engine warnings |

## Security

| Item | Status | Notes |
|------|--------|-------|
| SSL enabled | ☐ | HTTPS via reverse proxy |
| APP_DEBUG=false | ☐ | Never expose in production |
| Registration off | ☐ | `MOZIA_REGISTRATION_ENABLED` unset; first admin via `mozia:bootstrap-admin` |
| DevTools off | ☐ | `MOZIA_DEVTOOLS_ENABLED` unset in production |
| Rate limiting enabled | ☐ | Laravel throttle middleware |
| CORS configured | ☐ | Restrict origins if needed |

## Storage

| Item | Status | Notes |
|------|--------|-------|
| File storage configured | ☐ | S3, R2, or local disk |
| Session driver | ☐ | `database` or `redis` |

## Reliability

| Item | Status | Notes |
|------|--------|-------|
| Backups configured | ☐ | `mozia:backup` (PostgreSQL + local files); S3 files via your provider; keep `APP_KEY` separately |
| Monitoring enabled | ☐ | Logs, errors, uptime, and queue visibility |
| Cron for scheduler | ☐ | `* * * * * php artisan schedule:run` |
| Restore test completed | ☐ | At least one backup restore rehearsal |

## Optional

| Item | Status | Notes |
|------|--------|-------|
| CDN for assets | ☐ | Static files, images |
| Log aggregation | ☐ | Sentry, Logtail, etc. |
| Redis and PostgreSQL metrics visible | ☐ | Provider metrics or external dashboards |
