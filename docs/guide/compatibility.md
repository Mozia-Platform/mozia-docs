# Compatibility

What Mozia Core targets (the current release is 1.1.2), what has actually been verified, and what is not implemented.

## Database engines

| Engine | Status |
| --- | --- |
| **PostgreSQL 16** | **The Core 1.0 and 1.1 target**, and the only supported engine. Core 1.1.1 and 1.1.2 were qualified here on CircleCI (see [Release status](#release-status)); Core 1.0.0 and 1.1.0 were each qualified here on PHP 8.2 and 8.4: the full test suite, a fresh installation, the foreign-key upgrade, backup and restore, queue and scheduler, live integration, the full browser suite, two-client realtime and the nginx upload limit. 1.1.0 also ran per-collection partitioning and the Docker image at runtime. |
| PostgreSQL 18 | Testing of the 1.0.0 release candidate also ran here (full suite, backup and restore, realtime). Not qualified; `mozia:deployment-check` warns. |
| MySQL 8.4 | **Not yet supported.** Support is planned for Core 1.2.0 and has not been qualified. Regression coverage only, last run 2026-11-06; not part of any release qualification. |
| MariaDB 10.11 / 11.4 | **Not yet supported.** Support is planned for Core 1.2.0 and has not been qualified. Regression coverage only, last run 2026-11-06; not part of any release qualification. |

Core 1.1.2 supports PostgreSQL 16 only, like 1.1.1.

## PHP

PHP **8.2 or newer** is required. The Docker image ships 8.3; the Core 1.0.0 and 1.1.0
test suites pass on 8.2 and 8.4. 8.3 is not separately tested beyond the 1.1.0 Docker runtime gate.

The `db-compat-02` GitHub Actions workflow runs the regression suite on MySQL 8.4 and
MariaDB 10.11 and 11.4 so that a divergence in query semantics is caught early. It last
passed on 2026-11-06, before the 1.0.0 release candidate, and did not run for the 1.0.0
qualification. That is regression coverage, **not** production support. Running Mozia on them is
not a supported configuration.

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

Core 1.1.2, the current release, is a security and correctness patch on top of 1.1.1. It has
no database migrations, no dependency changes and no new settings, and supports PostgreSQL
16 only: MySQL and MariaDB are not yet supported, and their support is planned for Core
1.2.0. Changes a client or operator sees:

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

This documentation describes Mozia Core **1.1.2**, a security and correctness release on top
of **1.1.1** and **1.1.0**, which build on **1.0.0**, the first stable release. 1.1.2 is the
current release and the one these pages target; its source is the `v1.1.2` tag of the Core
repository. Its changes are listed under [Core 1.1.2](#core-1-1-2). Statements about
qualification and verification on these pages refer to 1.0.0 unless they name a later
release.

Core 1.1.1 has no database migrations and no dependency changes. Some answers change on
purpose:

- a record an app user creates with an ACL that names no reader gets the owner-only read
  grant, and an app-user update that sends `acl: null` or an ACL without `read` gets `422`
  (F4);
- SDK rate limits count per app user or key, with an app-wide ceiling, and requests that
  fail authentication are counted per client address (F5);
- app-user writes are authorized before they are validated, and a relation to a record the
  app user cannot read gets the same `422` as a missing one (F6);
- public keys no longer receive `created_by`, `acl` or `is_owner` (N1), nor any field that a
  record's ACL hides from anyone (N4);
- realtime no longer drops a second write to a record in the same second (N3);
- a field with `"required": true` refuses `null`, `""` and whitespace (#26).

Upgrading from 1.1.0 needs a legacy ACL audit first ([Operations](/guide/operations#upgrading-to-1-1-1-legacy-acl-audit)).
Core 1.1.1 was qualified on CircleCI: the backend suite on PHP 8.2 and 8.4 with PostgreSQL 16,
the extended release gates (installation, upgrade, backup and restore, queue, realtime, Docker
and end-to-end) and the Mozia Examples security suite.

Core 1.1.0 added:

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
[Quick Start](/guide/quick-start). `@mozia/js` 0.3.0 and `@mozia/react-native` 0.2.0 are on
npm at the versions documented. `mozia-cli` 0.2.0, which prints a new
app's one-time keys, is on npm too. See [SDK status](/sdks/).

## Mozia Platform releases

A Mozia Platform release names a set of component versions that were released and tested
together. It is not a version of Core or of any package: each component keeps its own version
number, and a number changes only when that component ships an update.

**Mozia Platform 1.0.0**, the first public release:

| Component | Version |
| --- | --- |
| Mozia Core | **1.1.0** (tag `v1.1.0`) |
| CLI `mozia-cli` | **0.2.0** |
| JavaScript `@mozia/js` | **0.3.0** |
| React Native `@mozia/react-native` | **0.2.0** |
| Flutter `mozia_flutter` | **1.0.0** |
| iOS Swift package `Mozia` | **1.0.0** (tag `1.0.0`) |
| Android `io.github.mozia-platform:mozia-android` | **1.0.0** |
| Mozia Cloud | coming soon; not part of a platform release |

Mozia Core **1.0.0** is an earlier Core release; it is not Mozia Platform 1.0.0.

A new platform release is curated: it is made when a set of component updates has been tested
together, not for every package patch. Component releases between platform releases are listed
in each component's changelog.

## Versions

Core, the CLI and each SDK have **independent** version numbers.

| Component | Version for Core 1.1 | Where to get it |
| --- | --- | --- |
| Mozia Core | 1.1.2 | source (tag `v1.1.2`); build the Docker image locally (no published image) |
| CLI `mozia-cli` | 0.2.0 | `npm install -g mozia-cli@0.2.0` |
| JavaScript `@mozia/js` | 0.3.0 | `npm install @mozia/js@^0.3.0` |
| React Native `@mozia/react-native` | 0.2.0 | `npm install @mozia/react-native@^0.2.0` (with `@mozia/js` 0.3.0) |
| Flutter `mozia_flutter` | 1.0.0 | pub.dev: `flutter pub add mozia_flutter` (`dart pub add mozia_flutter` in a Dart package) |
| iOS (Swift package `Mozia`) | 1.0.0 | Swift Package Manager: `.package(url: "https://github.com/Mozia-Platform/mozia-ios.git", from: "1.0.0")` |
| Android `io.github.mozia-platform:mozia-android` | 1.0.0 | Maven Central: `implementation("io.github.mozia-platform:mozia-android:1.0.0")` |
| Mozia Cloud | — | coming soon; not available |

The JavaScript and React Native SDKs work with Core 1.0.0 and 1.1.0: 1.1.0 changed no route,
header or response they use. 1.1.1 includes no SDK change; each of its changes reaches a
client as a status code and error body that already existed in 1.1.0, but the SDKs were not
re-verified against 1.1.1. Core 1.1.2 **does** need SDK changes: see
[SDK status](/sdks/#core-1-1-2). Earlier releases: [Core 1.0 at a glance](/history/core-1-0).

## Versioning policy

<!-- DRAFT: owner decision of 2026-11-29 (the multi-database release stays 1.2.0). Review the wording before this page is published. -->

Mozia Core is versioned `major.minor.patch`. Core, the CLI and each SDK have independent
version numbers.

- **Patch releases** fix defects and security issues. Core 1.1.1 and 1.1.2 were patch
  releases that changed some answers on purpose to close security and correctness issues;
  their release notes list each change, with how to keep the old behaviour where that is
  possible.
- **Minor releases before the public launch may change query, search and response-shape
  semantics:** what search matches, which `$regex` patterns are accepted and what they
  match, how strings sort and compare, and the JSON shape of response fields. Each such
  change is listed first in that release's notes, under "Breaking behaviour changes", with a
  before and after example and what to do. The planned Core 1.2.0 (not yet released) is such
  a release.
- **After the public launch,** any breaking change to the REST API, including query and
  search semantics, requires a major version.
