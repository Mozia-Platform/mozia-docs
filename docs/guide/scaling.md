# Running on several machines

Mozia Core is **self-hosted software**. There is no hosted or managed Mozia service today;
Mozia Cloud is coming soon. Billing, quotas and hosted mode are not part of Core and stay inert
unless a separate hosted deployment enables them.

## Processes

A single Docker container runs everything below for you. To split Mozia across machines, run
these processes separately:

| Process | Command or component |
| --- | --- |
| Web | nginx + PHP-FPM, as in the Docker image built from source |
| Queue worker (`default`) | `php artisan queue:work --queue=default` |
| Queue worker (`realtime`) | `php artisan queue:work --queue=realtime` (only with a realtime transport) |
| Scheduler | `php artisan schedule:run` every minute |
| Realtime transport (optional, Beta) | a Pusher-protocol server such as Laravel Reverb |
| Data | PostgreSQL 16, Redis, and local disk or S3-compatible object storage for files |

Run the workers and the scheduler as the same unprivileged user as the web process (`www-data`
in the image), so all of them can write the same log and storage paths. Run operator commands as
that user too, for example `docker exec -u www-data <container> php artisan …`.

Point every process at the same database, Redis and file storage, and give them the same
`APP_KEY`. Run `php artisan mozia:deployment-check` after every change.

## Limits

- **Proxies and load balancers** in front of Mozia are untested in Mozia Core. Terminate TLS in
  front of it and keep `APP_URL` equal to the public URL.
- **Partitions:** new collections get their own records partition; creating one briefly locks
  the records table. Collections from before 1.1.0 stay in the default partition
  ([Operations](/guide/operations#partitioning)).
- **Realtime** is Beta: events written while the transport is down are dropped, not delivered
  later ([Realtime](/guide/realtime)).
- **Files on local disk** are not shared between machines; use S3-compatible storage when more
  than one web process serves files ([Files](/guide/files#storage-configuration)).

See also [Deployment](/guide/deployment), [Operations](/guide/operations) and
[Known limitations](/guide/limitations).
