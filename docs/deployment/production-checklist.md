# Production Checklist

See also: [Hosted Architecture](/deployment/hosted-architecture) and [Monitoring and Backups](/deployment/monitoring-and-backups)

Before going live, ensure:

## Infrastructure

| Item | Status | Notes |
|------|--------|-------|
| PostgreSQL configured | ☐ | Use dedicated DB, not SQLite |
| Redis enabled | ☐ | For cache, queue, sessions |
| Queue worker (default) running | ☐ | `php artisan queue:work --queue=default` |
| Queue worker (realtime) running | ☐ | `php artisan queue:work --queue=realtime` |
| Scheduler running | ☐ | Separate scheduler process recommended |
| Websocket transport running | ☐ | Optional. Only needed if you install LiveQuery delivery over WebSockets |
| Load balancer in front of API instances | ☐ | Recommended for hosted deployments |

## Security

| Item | Status | Notes |
|------|--------|-------|
| SSL enabled | ☐ | HTTPS via reverse proxy |
| APP_DEBUG=false | ☐ | Never expose in production |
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
| Backups configured | ☐ | PostgreSQL + files |
| Monitoring enabled | ☐ | Logs, errors, uptime, and queue visibility |
| Cron for scheduler | ☐ | `* * * * * php artisan schedule:run` |
| Restore test completed | ☐ | At least one backup restore rehearsal |

## Optional

| Item | Status | Notes |
|------|--------|-------|
| CDN for assets | ☐ | Static files, images |
| Log aggregation | ☐ | Sentry, Logtail, etc. |
| Redis and PostgreSQL metrics visible | ☐ | Provider metrics or external dashboards |
