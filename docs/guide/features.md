# Supported features

What Mozia Core supports, what is Beta, and what is excluded. A feature can be routable in
the API and still be excluded here; this page, not the route table, is the contract.

## Supported

| Feature | Notes |
| --- | --- |
| Apps, collections with typed fields, records | [Core concepts](/guide/concepts) |
| App-user signup, login, sessions, password reset, email verification | [Authentication](/guide/authentication) |
| Collection grants, record ACLs, field-level hiding | Closed by default; [ACL](/guide/concepts#acl-and-roles) |
| Queries: filters, typed equality, null semantics, ordering, offset and cursor pagination | [Data](/guide/data) |
| `$regex` on record data | Bounded: 256 characters, no backreferences, 2 s per query ([limits](/guide/data#regular-expressions)) |
| File upload, download, delete | 50 MiB per file; local disk or S3-compatible storage ([Files](/guide/files)) |
| Typed app keys | Public keys read only; secret keys server-side ([Keys](/api/keys)) |
| Dashboard with a CLI-created first administrator | Registration off by default |
| Backup and restore of the database and local files | [Backup and restore](/guide/backup-restore) |
| Deployment self-check | `php artisan mozia:deployment-check` |
| Data retention commands | Off until you configure periods ([Operations](/guide/operations#retention)) |

## Beta

| Feature | Limitation |
| --- | --- |
| [Realtime](/guide/realtime) | Best effort, at most once; events during a transport outage are lost |
| Search (`/api/apps/{app}/search`) | Substring match over a record's JSON data, not full-text search; scans the app's records. On for every app, no per-app switch. Since 1.1.2 it shares the records routes' SDK rate limit and returns full pages with an exact `meta.total` |
| [Push notifications](/push/) | New in Core 1.3.0, **disabled by default**; not production-stable. Clients register their own device via `installations.*` (app-user session). **Sending** needs a server key or dashboard session and answers `501 PUSH_UNAVAILABLE` until a provider is enabled; real-device delivery is not independently verified |
| [Webhooks](/webhooks/) | New in Core 1.4.0, **BETA**. HMAC-signed, SSRF-protected delivery of record changes to app-scoped HTTPS endpoints. Inert until an operator creates a subscription; at-least-once delivery (possible duplicates, no ordering). Server-side management only |
| [Lifecycle Hooks](/lifecycle-hooks/) | New in Core 1.5.0, **BETA**. External-HTTP hooks (`beforeCreate` … `afterDelete`) that call an app-scoped HTTPS endpoint before or after a record write; a **before** hook may validate, transform, or reject, and **fails the write closed** if unavailable; after hooks are at-least-once. SSRF-protected and HMAC-signed, reusing the webhooks transport. **Separate from the disabled Cloud Code hooks** below — Core still runs no uploaded code. Inert until an operator creates an active hook; server-side management only |
| [OSS Functions Runtime](/functions/) | New in Core 1.6.0, **BETA**, **disabled by default**. Runs an app's JavaScript in an external, out-of-process sandbox (gVisor), fail-closed. **Not** the disabled in-process Cloud Code below — this is the external runtime. Invocation needs an execution identity; server-side management only |
| [Advanced Record Authorization](/guide/access-policy) | New in Core 1.7.0, **BETA**, **opt-in / off by default**. A per-collection `access_policy` derives a record's read access from a parent record and lets Core assign the author, instead of client-set ACLs. One level of inheritance; set on the collection's schema via the API, CLI, or the Dashboard editor (since 1.7.1) |

## Excluded from Mozia Core

Details, including what the SDKs and the CLI do: [Not included in Mozia Core](/guide/not-included).

| Feature | What the API does |
| --- | --- |
| Cloud Code (functions, in-process hooks) | The legacy **in-process** `beforeSave` / `afterSave` cloud code. Creating, activating or invoking answers `503 CLOUD_CODE_DISABLED`. Listing, deleting and deactivating still work, from a dashboard session. A hook left active by an earlier release makes writes to its collection fail with `503 CLOUD_CODE_DISABLED` until it is deactivated. **Not** the same as the new external-HTTP [Lifecycle Hooks](/lifecycle-hooks/) (BETA), which run no code in Core. |
| Outbound webhooks (BETA) | Added in Core 1.4.0 as **BETA**: HMAC-signed, SSRF-protected delivery of record changes to app-scoped HTTPS endpoints. Disabled until an operator creates a subscription; at-least-once delivery (possible duplicates, no ordering). See [Webhooks](/webhooks/). (The legacy `webhook_key` key type is unrelated and authorizes nothing.) |
| App-user roles or groups | Not included. ACL `roles` entries name dashboard roles; for app users they grant nothing ([ACL](/guide/concepts#acl-and-roles)). |
| Payments (Stripe plugin) | Off unless `MOZIA_PAYMENTS_ENABLED=true`. Not supported even when enabled. |
| Billing, quotas, hosted mode | Not part of Core; inert unless a hosted deployment enables them |
| Moving existing records into per-collection partitions | Collections created before 1.1.0 keep their records in the default partition; see [Operations](/guide/operations#partitioning) |
| Adding another dashboard account to an app (team membership) | Not available; an app is operated by its owner and platform administrators |
| MySQL, MariaDB, SQLite | SQLite is not supported in production. MySQL 8.4 and MariaDB 10.11 / 11.4 are **first-class supported engines in Core 1.3.0** (fresh install and a verified 1.2.0 → 1.3.0 upgrade); Core 1.2.0 and earlier support PostgreSQL 16 only in production ([Compatibility](/guide/compatibility)) |
| Upgrades from pre-1.0 builds | Possible but not certified ([Operations](/guide/operations#upgrades)) |

Device installation registration (`/me/installation`) is self-service: a client calls it with
its **app-user session**, and the client SDKs ship it as `installations.*`. Push **sending** and
**provider configuration**, by contrast, are served only to a server key (`X-Mozia-Api-Key`)
whose type allows the route, or to a dashboard session; until an operator enables push per app,
`push/send` answers `501 PUSH_UNAVAILABLE`. Cloud functions and hooks are served to a dashboard
session only: no key type holds the Cloud Code capabilities, so every key, the master key
included, is refused with `403 FORBIDDEN`, and an enabled function still answers
`503 CLOUD_CODE_DISABLED`. The client SDKs therefore do not **send** push or run functions:
their `push` and `functions` methods fail locally with `CLIENT_UNSUPPORTED` ([SDK status](/sdks/)).

## Platform support

PostgreSQL 16 has been the supported engine since Core 1.0; Core 1.0.0, 1.1.0, 1.1.1 and 1.1.2
were qualified on it with PHP 8.2 and 8.4. **Core 1.3.0** adds **MySQL 8.4** and **MariaDB
10.11 / 11.4** as first-class supported engines, qualified on PHP 8.2 and 8.4 with a fresh
install and a verified 1.2.0 → 1.3.0 upgrade on every engine. See
[Compatibility](/guide/compatibility).
