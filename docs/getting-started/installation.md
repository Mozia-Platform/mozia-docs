# Installation

Mozia Core is self-hosted. The tested installation path is Core's own guide,
[`docs/GETTING_STARTED.md`](https://github.com/Mozia-Platform/mozia-core/blob/main/docs/GETTING_STARTED.md)
in the Core repository. This page summarises it; follow the guide for the exact steps.

## Prerequisites

- **PostgreSQL 16** — the engine Core 1.0 targets and was qualified on. Other PostgreSQL
  majors are not qualified; MySQL, MariaDB and SQLite are not supported.
- **PHP 8.2+** (qualified on 8.2 and 8.4)
- **Redis**
- **Docker** and **git** for the image route below (PHP, Composer and Node run inside
  the image build)

## Option 1: Run a release (Docker image built from source)

There is **no published Mozia image**; build it from the repository:

```bash
git clone https://github.com/Mozia-Platform/mozia-core.git && cd mozia-core
docker build --file Dockerfile --tag mozia-core:local .
```

Then follow `docs/GETTING_STARTED.md` from step 3: start PostgreSQL 16, Redis and object
storage, generate and keep an `APP_KEY`, run the container, migrate, and run
`php artisan mozia:deployment-check`.

## Create the first administrator

Public dashboard registration is **off** on a new installation (`/register` answers
`404`). Create the first account, the platform administrator, from the server's shell:

```bash
printf '%s\n' "$ADMIN_PASSWORD" | php artisan mozia:bootstrap-admin \
  --name="Admin" --email="admin@example.com" --password-stdin
```

(In the Docker setup, run it with `docker exec -i <container> php artisan ...`.)

## Option 2: Work on Mozia itself (Laravel Sail)

For developing Mozia, not for deploying it. Requires Docker plus PHP 8.2+, Composer,
Node.js and npm on the host:

```bash
git clone https://github.com/Mozia-Platform/mozia-core.git
cd mozia-core
cp .env.example .env
composer install
./vendor/bin/sail up -d
./vendor/bin/sail artisan key:generate
./vendor/bin/sail artisan migrate
npm install && npm run build
./vendor/bin/sail artisan queue:work
```

## Realtime (optional, Beta)

Realtime needs a Pusher-protocol transport such as Laravel Reverb, plus a worker on the
`realtime` queue. Without a transport, subscriptions are refused with
`503 REALTIME_UNAVAILABLE`, which is a supported configuration.

```env
BROADCAST_CONNECTION=reverb
REVERB_APP_ID=<your app id>
REVERB_APP_KEY=<your key>
REVERB_APP_SECRET=<your secret>
REVERB_HOST=<host clients connect to>
REVERB_PORT=<port>
REVERB_SCHEME=https
```

```bash
php artisan reverb:start
php artisan queue:work --queue=realtime
```

Clients must be given the same key, host, port and scheme explicitly. See Core's
[Realtime guide](https://github.com/Mozia-Platform/mozia-core/blob/main/docs-site/guide/realtime.md).

## Next step

[Create your first app](/getting-started/create-first-app).
