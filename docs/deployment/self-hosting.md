# Self-Hosting

Deploy Mozia on your own infrastructure.

## Requirements

- **PHP 8.2+**
- **PostgreSQL 18** (with JSONB)
- **Redis**
- **Node.js 22+** (for build)

## Docker (recommended)

Use Laravel Sail for a quick production-like setup:

```bash
git clone https://github.com/Mozia-Platform/mozia.git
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

BROADCAST_CONNECTION=reverb
REVERB_APP_ID=mozia
REVERB_APP_KEY=your-key
REVERB_APP_SECRET=your-secret
REVERB_HOST=0.0.0.0
REVERB_PORT=6001
REVERB_SCHEME=http
```

```bash
./vendor/bin/sail up -d
./vendor/bin/sail artisan migrate
./vendor/bin/sail npm install && ./vendor/bin/sail npm run build
```

## Manual install

1. Clone the repo
2. `composer install --no-dev`
3. Configure `.env` (DB, Redis, Reverb)
4. `php artisan migrate`
5. `npm install && npm run build`
6. Queue worker: `php artisan queue:work`
7. Reverb: `php artisan reverb:start`

## Production checklist

| Item | Notes |
|------|-------|
| **HTTPS** | Use reverse proxy (Nginx, Caddy) |
| **Queue** | Run `queue:work` or use Redis/SQS |
| **Reverb** | Run WebSocket server for realtime |
| **Cron** | `* * * * * php artisan schedule:run` |
| **Sessions** | Use `database` or `redis` driver |

## Workers

For production, run:

- **Web server** — PHP-FPM or `php artisan serve` (dev only)
- **Queue worker** — `php artisan queue:work --tries=3`
- **Reverb** — `php artisan reverb:start`

## Scaling

- **Horizontal**: Multiple app servers behind load balancer
- **Queue**: Redis or database queue
- **Redis**: Shared cache and sessions
- **PostgreSQL**: Partitioning by `collection_id` (built-in)
