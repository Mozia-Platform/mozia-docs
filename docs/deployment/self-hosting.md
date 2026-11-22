# Self-Hosting

Mozia Core is self-hosted software; there is no hosted Mozia service. Core's
[Deployment guide](https://github.com/Mozia-Platform/mozia-core/blob/main/docs-site/guide/deployment.md)
and [`docs/GETTING_STARTED.md`](https://github.com/Mozia-Platform/mozia-core/blob/main/docs/GETTING_STARTED.md)
are the reference.

## Requirements

- **PostgreSQL 16** (the Core 1.0 target; other majors are not qualified, and MySQL,
  MariaDB and SQLite are not supported)
- **PHP 8.2+**
- **Redis**
- Local disk or S3-compatible object storage for files (50 MiB per file)

## Docker

There is no published image. Build it from source and follow `docs/GETTING_STARTED.md`:

```bash
git clone https://github.com/Mozia-Platform/mozia-core.git && cd mozia-core
docker build --file Dockerfile --tag mozia-core:local .
```

The image runs nginx and PHP-FPM, one queue worker per queue (`default`, `realtime`)
and the scheduler.

Production settings to review in `.env`:

```env
APP_ENV=production
APP_DEBUG=false
APP_URL=https://your-domain.com

DB_CONNECTION=pgsql
DB_HOST=your-postgres-host
DB_DATABASE=mozia
DB_USERNAME=your_user
DB_PASSWORD=your_password

REDIS_HOST=your-redis-host
QUEUE_CONNECTION=redis
CACHE_STORE=redis
```

Run `php artisan mozia:deployment-check` after every change.

## Production checklist

| Item | Notes |
|------|-------|
| **HTTPS** | Terminate TLS in front of Mozia. Proxies and load balancers are untested in Core 1.0 |
| **Queue** | Workers for `default`, and for `realtime` if you run a transport |
| **Realtime transport** | Optional (Beta). A Pusher-protocol server such as Laravel Reverb |
| **Cron** | `* * * * * php artisan schedule:run` |
| **Registration** | Leave `MOZIA_REGISTRATION_ENABLED` off; create the first admin with `mozia:bootstrap-admin` |
| **Backups** | `mozia:backup` covers PostgreSQL and local files; keep `APP_KEY` separately |

## Workers

- **Web server** — nginx + PHP-FPM (as in the Docker image)
- **Queue worker (default)** — `php artisan queue:work --queue=default`
- **Queue worker (realtime)** — `php artisan queue:work --queue=realtime`
- **Scheduler** — `* * * * * php artisan schedule:run`
- **Optional realtime transport** — `php artisan reverb:start`

## Scaling

- Records live in a **single table partition**. Core does not create per-collection
  partitions, and you should not create them by hand.
- Proxies and load balancers in front of Mozia are untested in Core 1.0.
- Realtime is Beta: events written while the transport is down are dropped.

See Core's [Known limitations](https://github.com/Mozia-Platform/mozia-core/blob/main/docs-site/guide/limitations.md).
