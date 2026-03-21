# Production Checklist

Before going live, ensure:

## Infrastructure

| Item | Status | Notes |
|------|--------|-------|
| PostgreSQL configured | ☐ | Use dedicated DB, not SQLite |
| Redis enabled | ☐ | For cache, queue, sessions |
| Queue workers running | ☐ | `php artisan queue:work` |
| Websocket transport running | ☐ | Optional. Only needed if you install LiveQuery delivery over WebSockets |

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
| Monitoring enabled | ☐ | Logs, errors, uptime |
| Cron for scheduler | ☐ | `* * * * * php artisan schedule:run` |

## Optional

| Item | Status | Notes |
|------|--------|-------|
| CDN for assets | ☐ | Static files, images |
| Log aggregation | ☐ | Sentry, Logtail, etc. |
