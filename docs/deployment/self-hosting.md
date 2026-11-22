# Self-Hosting

Deploy the Mozia OSS core on your own infrastructure.

For the recommended managed-service topology, see [Hosted Architecture](/deployment/hosted-architecture).

## Requirements

- **PHP 8.2+**
- **PostgreSQL 18** (with JSONB)
- **Redis**
- **Node.js 22+** (for build)

## Docker (recommended)

Use Laravel Sail for a quick production-like setup:

```bash
git clone https://github.com/Mozia-Platform/mozia-core.git mozia
cd mozia
cp .env.example .env
php artisan key:generate
```

Edit `.env`:

```env
APP_ENV=production
APP_DEBUG=false
APP_URL=https://your-domain.com

DB_CONNECTION=pgsql
DB_HOST=pgsql
DB_DATABASE=mozia
DB_USERNAME=your_user
DB_PASSWORD=your_password

REDIS_HOST=redis
REDIS_PASSWORD=null

QUEUE_CONNECTION=redis
CACHE_STORE=redis
```

```bash
./vendor/bin/sail up -d
./vendor/bin/sail artisan migrate
./vendor/bin/sail npm install && ./vendor/bin/sail npm run build
./vendor/bin/sail artisan queue:work
```

## Manual install

1. Clone the repo
2. `composer install --no-dev`
3. Configure `.env` (DB, Redis, queue, storage)
4. `php artisan migrate`
5. `npm install && npm run build`
6. Queue worker: `php artisan queue:work`
7. Optional websocket transport: install and run Laravel Reverb separately if you need LiveQuery delivery over WebSockets

## Production checklist

| Item | Notes |
|------|-------|
| **HTTPS** | Use reverse proxy (Nginx, Caddy) |
| **Queue** | Run `queue:work` or use Redis/SQS |
| **Realtime transport** | Optional. Install and run Laravel Reverb separately if you need LiveQuery over WebSockets |
| **Cron** | `* * * * * php artisan schedule:run` |
| **Sessions** | Use `database` or `redis` driver |

## Workers

For production, run:

- **Web server** — Nginx + PHP-FPM, or another equivalent Laravel web runtime
- **Queue worker (default)** — `php artisan queue:work --queue=default --tries=3`
- **Queue worker (realtime)** — `php artisan queue:work --queue=realtime --tries=3`
- **Scheduler** — `* * * * * php artisan schedule:run`
- **Optional realtime transport** — `php artisan reverb:start` only after installing/configuring Reverb separately

For hosted deployments on Railway, Fly, or similar platforms, run the web process, each worker, the scheduler, and Reverb as separate services.

## Scaling

- **Horizontal**: Multiple app servers behind load balancer
- **Queue**: Redis or database queue
- **Redis**: Shared cache and sessions
- **PostgreSQL**: Partitioning by `collection_id` (built-in)
- **Realtime**: The OSS core manages subscriptions; websocket delivery requires a separately operated broadcaster
- **Hosted deployments**: Prefer separate API, workers, scheduler, Redis, PostgreSQL, object storage, and Reverb services
