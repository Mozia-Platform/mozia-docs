# Hosted Architecture

::: danger There is no hosted Mozia service
Mozia Core 1.0 is **self-hosted software**. No hosted or managed Mozia service is
offered, and billing, quotas and hosted mode are not part of Core (they stay inert unless
a separate hosted deployment enables them). This page used to describe a planned hosted
topology; that plan is not a product.
:::

## Running Core on several machines

If you operate Core yourself and want to split it across services, run these processes
separately:

- the web process (nginx + PHP-FPM, as in the Docker image built from source)
- a queue worker for the `default` queue
- a queue worker for the `realtime` queue (only if you run a realtime transport)
- the scheduler (`php artisan schedule:run` every minute)
- optionally, a Pusher-protocol realtime server such as Laravel Reverb
- PostgreSQL 16, Redis, and local disk or S3-compatible object storage for files

Proxies and load balancers in front of Mozia are **untested** in Core 1.0, and
records use a single table partition. See Core's
[Deployment](https://github.com/Mozia-Platform/mozia-core/blob/main/docs-site/guide/deployment.md),
[Known limitations](https://github.com/Mozia-Platform/mozia-core/blob/main/docs-site/guide/limitations.md)
and [Self-Hosting](/deployment/self-hosting).
