---
description: What Mozia Core targets and what has actually been verified — supported database engines, PHP versions, SDK and CLI compatibility, the current release and what is not implemented.
---

# Compatibility

<script setup>
// Current-release version comes from release-manifest.json via the data loader, so the
// current-release mentions below never drift. Historical/qualification versions stay literal.
import { data as v } from '../.vitepress/versions.data.ts'
</script>

What Mozia Core targets (the current release is **{{ v.versions.core }}**), what has actually been verified, and
what is not implemented. Some 1.0/1.1 qualification narrative is retained below for historical
context where it has not been superseded.

## Database engines

| Engine | Status |
| --- | --- |
| **PostgreSQL 16** | **A first-class engine through Core 1.3.0**, fully supported including upgrades. Core 1.3.0 qualified it on PHP 8.2 and 8.4 (full matrix + the 1.2.0 → 1.3.0 upgrade replay); 1.2.0, 1.1.1 and 1.1.2 were qualified here on CircleCI (see [Release status](#release-status)); Core 1.0.0 and 1.1.0 were each qualified here on PHP 8.2 and 8.4: the full test suite, a fresh installation, the foreign-key upgrade, backup and restore, queue and scheduler, live integration, the full browser suite, two-client realtime and the nginx upload limit. 1.1.0 also ran per-collection partitioning and the Docker image at runtime. |
| PostgreSQL 18 | Testing of the 1.0.0 release candidate also ran here (full suite, backup and restore, realtime). Not qualified; `mozia:deployment-check` warns. |
| **MySQL 8.4** | **Supported in Core 1.3.0.** Qualified on PHP 8.2 and 8.4 with a fresh install and the 1.2.0 → 1.3.0 upgrade replay. Before 1.3.0 this was regression coverage only, not production support. |
| **MariaDB 10.11 / 11.4** | **Supported in Core 1.3.0.** Qualified on PHP 8.2 and 8.4 with a fresh install and the 1.2.0 → 1.3.0 upgrade replay. Before 1.3.0 this was regression coverage only, not production support. |

::: tip Released in Core 1.3.0
**Core 1.3.0** promotes **MySQL 8.4** and **MariaDB 10.11 / 11.4** to first-class supported engines
alongside **PostgreSQL 16**. The 1.3.0 qualification ran the full release matrix — all four engines
on **PHP 8.2 and 8.4** (eight cells), a fresh installation per cell, and a released
**1.2.0 → 1.3.0 upgrade replay on every engine** — with zero failed or risky tests. See the
[Push notifications](/push/) section for the 1.3.0 database-compatibility detail, including the
**destructive-rollback** note (rollback drops the new Push tables/data and the installation↔session
link — back up before upgrading).
:::

## PHP

PHP **8.2 or newer** is required. The Docker image ships 8.3; the Core 1.0.0 and 1.1.0
test suites pass on 8.2 and 8.4. 8.3 is not separately tested beyond the 1.1.0 Docker runtime gate.

The `db-compat-02` GitHub Actions workflow runs the regression suite on MySQL 8.4 and
MariaDB 10.11 and 11.4 so that a divergence in query semantics is caught early. It last
passed on 2026-11-06, before the 1.0.0 release candidate, and did not run for the 1.0.0
qualification. In Core 1.1.2 and earlier, that is regression coverage, **not**
production support. Core 1.3.0 makes MySQL 8.4 and MariaDB
10.11 / 11.4 first-class supported engines, qualified on PHP 8.2 and 8.4 with a fresh install
and a verified 1.2.0 → 1.3.0 upgrade replay on every engine.

## Query semantics

The repository carries a query-semantics contract that marks each clause implemented or
proposed. It is the authority; this page summarises it.

| Clause | Status |
| --- | --- |
| **C1** — missing field vs JSON null vs a value | **Implemented**; last verified on all four engines on 2026-11-06 |
| **C2** — type-sensitive equality | **Implemented**; last verified on all four engines on 2026-11-06 |
| C5.1 / C5.2 — case sensitivity, trailing space | Implemented |
| **C5.3** — collation does not vary results between deployments | **NOT implemented.** Pin collation explicitly if you need it. |
| C4 — ordering and cursor pagination | **Implemented**: stable default order, previous and next cursors, `422` for unusable cursors |
| C7.2 / C7.3 — `$regex` | **Implemented** on PostgreSQL: data fields only, 256 characters, no backreferences, 2 s limit. Dialects differ between engines; not portable. |
| Numeric domains, ordering, nested paths and others | See the contract — several remain proposals |

Implemented does not mean certified. The clauses above are pinned by tests that also run on
MySQL and MariaDB when the `db-compat-02` workflow runs (last on 2026-11-06), which is not
the same as supporting those engines in production.

## Realtime

**Beta** (best effort, at most once). Two-client delivery was verified on the release
candidate on PostgreSQL 18 and on PostgreSQL 16. See [Realtime](/guide/realtime).

## Self-hosted Core and hosted functionality

Everything documented here is **self-hosted Mozia Core**. It runs standalone and requires
no private package.

**Mozia Cloud** — coming soon, a hosted way to use Mozia; not available yet. Its billing
and quota layer is not part of Core and is not documented here. A Core deployment has no
billing or quota enforcement. Core's repository does contain a Stripe Payments plugin; it
is **off** unless `MOZIA_PAYMENTS_ENABLED=true`, and it is not supported in Mozia Core.

## Core 1.1.2

Core 1.1.2 is a security and correctness patch on top of 1.1.1 (its behaviour carries forward into 1.2.0 and the current 1.3.0). It has
no database migrations, no dependency changes and no new settings, and supports PostgreSQL
16 only: MySQL and MariaDB support arrived in Core 1.3.0,
including a verified upgrade path. Changes a client or operator sees:

- **Write receipts.** A record create or update (`POST`, `PUT`, `PATCH`) returns the record
  only to a caller that may read it afterwards. Any other caller gets a receipt with
  exactly `id`, `app_id`, `collection_id`, `readable: false`, `created_at` and
  `updated_at`, and no `data` ([Records](/api/records#write-responses)).
- **Included app users are ids only for app users and public keys.** `?include=` of an
  `app_users` relation gives them `{id, app_id, data: {}, created_at: null,
  updated_at: null}` for every app user but an app user's own entry, whether the id exists
  or not. An app user may name in such a relation only themselves, app users the record's
  ACL grants and, on an update of a record they can read, ids already in its relation
  fields; any other id gets the `422` a missing user gets ([Core concepts](/guide/concepts#record-and-field-acls)).
- **Master keys.** Only the app owner, a member of the system Admin role that still grants
  `keys.manage`, and super admins create, rotate or revoke a master key from the Dashboard,
  a Dashboard session or the CLI; with an API key, only a master key does
  ([Keys](/api/keys#managing-keys)). Core 1.1.x has no team membership
  management, so the member rules apply only to member records that exist outside it.
- **Keys never outlive or outrank their issuer.** A key creates, rotates or revokes only keys
  whose capabilities it holds, and a key with an expiry creates or rotates only keys that
  expire no later than it does.
- **DevTools bodies.** Logged request and response bodies go only to readers who may manage
  master keys; every other `devtools.read` holder gets `bodies_withheld: true`
  ([DevTools](/devtools/overview)).
- **Relation delete rules are enforced as restrict.** Deleting a record or collection still
  referenced through a relation field with a stored `on_delete` rule answers
  `409 RELATION_DELETE_RESTRICTED`; new or changed rules are refused with `422`
  ([Errors](/api/errors#codes)).
- **Record `data` keeps numeric keys** over REST, except that an object whose keys are
  exactly `0` to `n-1`, and `{}`, are still stored and returned as lists
  ([Response shapes](/api/records#response-shapes)).
- **Payments plugin** (not supported in Mozia Core): `amount` must be a JSON integer or a
  string of digits only; every JSON float, `1000.0` included, and signs, exponents,
  booleans, `null` and objects get `422` before the provider is called.
- **Search** is rate-limited and returns full pages with an exact `meta.total`; `%` and `_`
  match literally.
- **SDKs.** The Android and Flutter SDK 1.0.0 do not handle receipts (Android) or list-shaped
  `data` (both). Fixed releases are pending release ([SDK status](/sdks/#core-1-1-2)).

Core 1.1.2 was released on 2026-11-29 (tag `v1.1.2`) and qualified on CircleCI: the backend
suite on PHP 8.2 and 8.4 with PostgreSQL 16, including an automated test of the legacy ACL
audit SQL; the extended release gates (production install, data gates, end-to-end,
integration, realtime gateway and Docker runtime); and the Mozia Examples security suite.
Upgrading needs a few steps first ([Operations](/guide/operations#upgrading-to-1-1-2)).

## Release status

The current released Core is **1.7.1** (tag `v1.7.1`). Over the 1.3.0 engine-support line it adds
outbound **Webhooks** (BETA, 1.4.0), **Lifecycle Hooks** (BETA, 1.5.0), the **OSS Functions
Runtime** (BETA, 1.6.0, disabled by default) and **Advanced Record Authorization** (BETA, 1.7.0,
opt-in); **MySQL 8.4** and **MariaDB 10.11 / 11.4** are first-class supported engines alongside
PostgreSQL 16 (see [Database engines](#database-engines)).

**1.7.0** adds **Advanced Record Authorization** (BETA, opt-in). A collection may set an
`access_policy` so a record's readability is derived from a parent record's permissions and
per-record ACL: a child ACL can still narrow access but never widen it beyond what the parent
allows (see [Access Policy](/guide/access-policy)). It is **off by default** and managed through the
Collections API and the CLI (`mozia collections create/update --config`); a dedicated Dashboard
editor is deferred to a later release. The upgrade applies one additive migration and is
byte-compatible with 1.6.2 for apps that do not opt in.

**1.6.2** (the prior release) was a delivery-reliability maintenance release (no new features, no schema or API change).
It bounds retry across Functions, Webhooks, Lifecycle Hooks and Push: a worker killed between
claiming a delivery and recording its result is no longer re-dispatched without bound — once attempts
exceed `max_attempts` the delivery is terminalized. That terminal outcome is recorded as **unknown**
(an abandoned attempt may already have reached the external endpoint), distinct from a confirmed
failure — a `Failed` status does **not** mean the provider never accepted the delivery. Delivery stays
**at-least-once**: duplicate side effects remain possible; it is not exactly-once and not
duplicate-free.

::: warning Push notifications are BETA / experimental in 1.3.0
Real-device APNs/FCM delivery has **not** been independently verified. `provider_accepted` means the
provider accepted the request, not that the device received the notification; duplicate delivery is
possible and there is no exactly-once guarantee. Push is **disabled by default** (no provider
configured answers `501 PUSH_UNAVAILABLE`; device installations are still stored) and is not
production-stable in this release. See [Push notifications](/push/).
:::

The narrative below is retained from **1.1.0** (which builds on **1.0.0**, the first
stable release) for historical context. Statements about qualification and verification in that
narrative refer to 1.0.0 unless they name 1.1.0. Core 1.1.0 added:

- one-time key provisioning: one public key per new app, secret keys only on request,
  values stored as hashes and shown once ([Keys](/api/keys));
- **Sign out everywhere** for an app user ([Sessions and keys](/guide/security#sessions-and-keys));
- `schema.strict`, which rejects undeclared fields ([Example app](/guide/example-app#the-model));
- `422` instead of `500` for a duplicate collection name;
- the PostgreSQL 16 client tools in the Docker image ([Backup and restore](/guide/backup-restore));
- the Sessions tab shows only what a member may see and do, and devices name their app user;
- collection writes are authorized before they are validated, so an unauthorized caller cannot
  learn whether a collection name exists;
- a new app can reuse the name of a deleted app;
- queue workers and the scheduler run as `www-data` in the Docker image; run `artisan` there with
  `docker exec -u www-data`;
- per-collection partitions of `records` for new collections. Existing collections keep their
  records in `records_default`; `mozia:deployment-check` counts them;
- the Docker build keeps host secrets and local state out of the image;
- dependency security updates: Symfony 7.4.24 and webauthn-lib 5.3.17 (13 advisories).

Core 1.1.0 was qualified on PostgreSQL 16 with PHP 8.2 and 8.4: the full test suite, a fresh
installation, the foreign-key upgrade, backup and restore, queue and scheduler, live integration,
the full browser suite, two-client realtime, per-collection partitions and the Docker image at
runtime.

There is no published container image: build it from source as in the
[Quick Start](/guide/quick-start). The SDKs and CLI are published at the Core {{ v.versions.core }} versions in the
table below. See [SDK status](/sdks/).

## Versions

Core, the CLI and each SDK have **independent** version numbers. The versions below are the ones
published for **Core {{ v.versions.core }}**.

| Component | Version for Core {{ v.versions.core }} | Where to get it |
| --- | --- | --- |
| Mozia Core | {{ v.versions.core }} | source (tag `v1.7.1`); build the Docker image locally (no published image) |
| CLI `mozia-cli` | 0.7.0 | `npm install -g mozia-cli@0.7.0` |
| JavaScript `@mozia/js` | 0.9.0 | `npm install @mozia/js@^0.9.0` |
| React Native `@mozia/react-native` | 0.4.0 | `npm install @mozia/react-native@^0.4.0` (with `@mozia/js` ^0.5.0) |
| Flutter `mozia_flutter` | 1.2.1 | `mozia_flutter: ^1.2.1` (pub.dev) |
| iOS (Swift Package) | 1.2.0 | `.package(url: "https://github.com/Mozia-Platform/mozia-ios.git", from: "1.2.0")` |
| Android `io.github.mozia-platform:mozia-android` | 1.2.0 | Maven Central: `io.github.mozia-platform:mozia-android:1.2.0` |
| Mozia Cloud | — | coming soon; not available |

The mobile SDKs (React Native, Flutter, iOS, Android) are unchanged since the Core 1.3.0 line — the
1.4.0 Webhooks and 1.5.0 Lifecycle Hooks surfaces are server-only. A separate iOS **1.1.1**
maintenance release fixes a `RecordsAPI.search()` compilation defect in 1.1.0; use iOS **1.2.0**
with Core 1.5.0.

The JavaScript and React Native SDKs work with Core 1.0.0 through {{ v.versions.core }}. Earlier releases:
[Core 1.0 at a glance](/history/core-1-0).
