# Monitoring and Backups

Mozia Core is self-hosted, so monitoring and backups are yours to run. Core's own guides
are the reference:
[Operations](https://github.com/Mozia-Platform/mozia-core/blob/main/docs-site/guide/operations.md)
and [Backup and restore](https://github.com/Mozia-Platform/mozia-core/blob/main/docs-site/guide/backup-restore.md).

## Check the deployment

```bash
php artisan mozia:deployment-check
```

It reports each capability as `OK`, `WARN`, `DEGRADED` or `UNAVAILABLE` — for example
`realtime UNAVAILABLE` when no transport is configured, or a warning when the database is
not PostgreSQL 16.

## Watch at least

- application errors (Laravel logs, or an error tracker you configure)
- queue workers for `default` and, if you run realtime, `realtime`, and `failed_jobs`
- PostgreSQL and Redis health and disk space
- the realtime transport, if you run one. Realtime is **Beta**: events written while the
  transport is down are dropped, not delivered later.

## Back up

- Core's backup and restore commands cover **PostgreSQL and local files**. Files on
  S3-compatible storage are not included; back them up with your storage provider.
- Keep the original `APP_KEY`: a restore needs it.
- Nothing is pruned by default. Request logs, expired sessions and tokens, failed jobs
  and record version history grow until you configure retention.
- Rehearse a restore before you depend on it.
