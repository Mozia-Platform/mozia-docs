# Mozia Core 1.0 at a glance (historical)

::: warning Historical page
This page describes **Mozia Core 1.0.0** as it was at that release, including the package
versions published at the time. It is kept for reference. The rest of this site describes the
current release, **Mozia Core 1.3.0**: see [Supported features](/guide/features),
[Compatibility](/guide/compatibility) and [SDK status](/sdks/).
:::

## What Mozia is today

- **Self-hosted only.** Mozia Core is software you run on your own infrastructure. There
  is no hosted Mozia service, no cloud tier and no billing.
- **No published image.** Build the Docker image from source, as described in Core's
  `docs/GETTING_STARTED.md`.
- **Licence:** Apache-2.0, © 2026 Mokhlas Hussein.

## Platform

| | Core 1.0.0 |
| --- | --- |
| Database | **PostgreSQL 16** is the target, and the release was qualified on it. Other PostgreSQL majors (for example 18) work but are not qualified; `mozia:deployment-check` warns. MySQL, MariaDB and SQLite are **not supported**. |
| PHP | **8.2 or newer**; qualified on 8.2 and 8.4. |
| Redis | Queue, cache and sessions. |
| Realtime transport | Optional. A Pusher-protocol server such as Laravel Reverb; without one, realtime subscriptions are refused with `503 REALTIME_UNAVAILABLE`. |

## Supported, Beta and excluded

| Status | Feature |
| --- | --- |
| Supported | Apps, collections with typed fields, records; app-user signup, login, sessions, password reset, email verification; collection grants, record ACLs and field-level hiding; queries with filters, ordering, offset and cursor pagination; bounded `$regex`; file upload, download and delete (**50 MiB per file**); typed app keys; the dashboard; backup and restore; `mozia:deployment-check` |
| **Beta** | **Realtime** (best effort, at most once; events during a transport outage are lost). **Search** (`/api/apps/{app}/search`) — a substring match over record JSON, **not** full-text search. |
| **Excluded** | **Push notifications** (`push/send` answers `501 PUSH_UNAVAILABLE`); **Cloud Code** — functions and hooks (create, activate, invoke answer `503 CLOUD_CODE_DISABLED`); **Payments** (Stripe plugin, off unless `MOZIA_PAYMENTS_ENABLED=true`, unsupported even then); billing, quotas and hosted mode; automatic per-collection partitioning (records use one table partition); adding another dashboard account to an app (team membership); MySQL, MariaDB, SQLite |
| Off by default | DevTools (`MOZIA_DEVTOOLS_ENABLED=true` to enable; otherwise `404 DEVTOOLS_DISABLED`); public dashboard registration (`MOZIA_REGISTRATION_ENABLED`; the first administrator is created with `php artisan mozia:bootstrap-admin`) |

## Who may call what

- **Nothing is readable by default.** A collection is closed until it grants
  `public_key_permissions` (for public app keys) or `app_user_permissions` (for signed-in
  app users). A caller with no grant gets **`404`**, the same answer as for a collection
  that does not exist.
- **Public keys** — `javascript_key`, `client_key`, `dotnet_key` — are the only keys a
  client may hold. They read granted collections and never write records.
- **Writes** need an app-user session (`X-Mozia-Session-Token`) and are checked against
  the collection grant and the record's ACL.
- **Secret keys** — `rest_api_key`, `master_key`, `webhook_key`, `file_key` — are for
  your own backend only.
- **Management routes** (`apps`, `keys`, `roles`, `sessions`, `installations`,
  `plugins`, and the excluded `push`, `functions`, `hooks`, `devtools`) read
  `X-Mozia-Api-Key` or a dashboard session only. A request carrying only
  `X-Mozia-App-Key` gets `401 UNAUTHENTICATED`.

## Errors

Every error uses one envelope, with a machine-readable `code`:

```json
{
  "success": false,
  "message": "Validation failed.",
  "code": "VALIDATION_ERROR",
  "errors": { "email": ["The email field must be a valid email address."] }
}
```

Validation failures are **`422`**. Rate limiting is `429` with code `RATE_LIMIT`; in Core 1.0.0
the JSON `429` carried no `Retry-After` header (1.1.0 sends one).
See [Errors](/api/errors).

## SDKs

No SDK is part of the Core 1.0 support contract. The source versions below are release
**candidates**; none of them is published in that version.

The "Published since" column reflects the current release set; the SDKs below have all been
published since Core 1.0. See [SDK status](/sdks/) for the current versions and install lines.

| SDK | Candidate at 1.0 | Published since | Realtime | Push and functions |
| --- | --- | --- | --- | --- |
| JavaScript `@mozia/js` | 0.3.0 | 0.5.0 on npm | socket client (Beta) | refused locally, `CLIENT_UNSUPPORTED` |
| React Native `@mozia/react-native` | 0.2.0 | 0.4.0 on npm (needs `@mozia/js` 0.5.0) | via `@mozia/js` | refused locally, `CLIENT_UNSUPPORTED` |
| Flutter `mozia_flutter` | 0.2.0 | 1.2.0 on pub.dev | socket client (Beta) | refused locally, `CLIENT_UNSUPPORTED` |
| iOS `Mozia` (Swift) | 0.2.0 | tagged 1.2.0 (SwiftPM) | socket client (Beta) | refused locally, `CLIENT_UNSUPPORTED` |
| Android `mozia-android` (Kotlin) | 0.2.0 | 1.2.0 on Maven Central (`io.github.mozia-platform:mozia-android`) | socket client (Beta) | refused locally, `CLIENT_UNSUPPORTED` |
| CLI `mozia-cli` | 0.2.0 | 0.3.0 on npm | — | reports Core's `501` / `503` |

**Push and functions in client SDKs.** Core serves them only to a server key, and a
client must never hold one. The client SDKs keep the methods for source compatibility,
mark them deprecated, and fail them **locally, without sending a request**, with code
`CLIENT_UNSUPPORTED` and no HTTP status. The CLI runs with your developer credentials
and shows Core's `501 PUSH_UNAVAILABLE` / `503 CLOUD_CODE_DISABLED` as they are.

At the time of Core 1.0.0, live verification of every SDK against it on PostgreSQL 16 was
still in progress. For the current state, see [SDK status](/sdks/#verification).
