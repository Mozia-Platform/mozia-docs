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
git clone https://github.com/Mozia-Platform/mozia.git
cd mozia
cp .env.example .env
php artisan key:generate
./vendor/bin/sail up -d
./vendor/bin/sail artisan migrate
./vendor/bin/sail npm install && ./vendor/bin/sail npm run build
```

Then visit `http://localhost` and log in (or register).

## Option 2: Manual install

```bash
git clone https://github.com/Mozia-Platform/mozia.git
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
```

## Realtime (optional)

For LiveQuery and WebSocket subscriptions, run Laravel Reverb:

```bash
# Add to .env
BROADCAST_CONNECTION=reverb
REVERB_APP_ID=mozia
REVERB_APP_KEY=mozia
REVERB_APP_SECRET=your-secret
REVERB_HOST=localhost
REVERB_PORT=6001
REVERB_SCHEME=http
```

```bash
php artisan reverb:start
```

## Next step

[Create your first app](/getting-started/create-first-app).
