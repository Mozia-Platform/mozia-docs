# Installation

Install Mozia locally using Docker (Sail) or a manual setup.

## Prerequisites

- **PHP 8.2+**
- **Composer**
- **Node.js 22+**
- **PostgreSQL 18**
- **Redis**

## Option 1: Laravel Sail (Docker)

The fastest way to run Mozia:

```bash
git clone https://github.com/Mozia-Platform/mozia-core.git mozia
cd mozia
cp .env.example .env
php artisan key:generate
./vendor/bin/sail up -d
./vendor/bin/sail artisan migrate
./vendor/bin/sail npm install && ./vendor/bin/sail npm run build
./vendor/bin/sail artisan queue:work
```

Then visit `http://localhost` and log in (or register).

## Option 2: Manual install

```bash
git clone https://github.com/Mozia-Platform/mozia-core.git mozia
cd mozia
composer install
cp .env.example .env
```

Edit `.env`:

```env
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_DATABASE=mozia
DB_USERNAME=your_user
DB_PASSWORD=your_password

REDIS_HOST=127.0.0.1
```

```bash
php artisan key:generate
php artisan migrate
npm install && npm run build
php artisan serve
php artisan queue:work
```

## Realtime (optional)

Mozia's OSS core stores subscriptions and emits broadcast events, but it does not bundle a websocket server. If you want LiveQuery delivery over WebSockets, install and operate a compatible broadcaster such as Laravel Reverb separately.

For managed deployments, use the hosted topology described in [Hosted Architecture](/deployment/hosted-architecture): API instances behind a load balancer, Redis, PostgreSQL, object storage, separate workers, and a separate Reverb service.

```bash
# Example .env values after installing Reverb separately
# BROADCAST_CONNECTION=reverb
# REVERB_APP_ID=mozia
# REVERB_APP_KEY=mozia
# REVERB_APP_SECRET=your-secret
# REVERB_HOST=localhost
# REVERB_PORT=6001
# REVERB_SCHEME=http
```

```bash
# only after installing/configuring Reverb separately
php artisan reverb:start
```

## Next step

[Create your first app](/getting-started/create-first-app).
