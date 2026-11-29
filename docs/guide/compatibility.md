# Compatibility

What Mozia Core targets (the current release is 1.1.1), what has actually been verified, and what is not implemented.

## Database engines

| Engine | Status |
| --- | --- |
| **PostgreSQL 16** | **The Core 1.0 and 1.1 target.** Core 1.0.0 and 1.1.0 were each qualified here on PHP 8.2 and 8.4: the full test suite, a fresh installation, the foreign-key upgrade, backup and restore, queue and scheduler, live integration, the full browser suite, two-client realtime and the nginx upload limit. 1.1.0 also ran per-collection partitioning and the Docker image at runtime. |
| PostgreSQL 18 | Testing of the 1.0.0 release candidate also ran here (full suite, backup and restore, realtime). Not qualified; `mozia:deployment-check` warns. |
| MySQL 8.4 | Regression coverage only, last run 2026-11-06; not part of the 1.0.0 qualification. **Not supported in production.** |
| MariaDB 10.11 / 11.4 | Regression coverage only, last run 2026-11-06; not part of the 1.0.0 qualification. **Not supported in production.** |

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
| **C1** — missing field vs JSON null vs a value | **Implemented**, enforced on all four engines |
| **C2** — type-sensitive equality | **Implemented**, enforced on all four engines |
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

## Release status

This documentation describes Mozia Core **1.1.1**, a security and correctness release on top
of **1.1.0**, which builds on **1.0.0**, the first stable release. 1.1.1 is the current release
and the one these pages target; its source is the `v1.1.1` tag of the Core repository.
Statements about qualification and verification on these pages refer to 1.0.0 unless they
name 1.1.0 or 1.1.1.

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

## Versions

Core, the CLI and each SDK have **independent** version numbers.

| Component | Version for Core 1.1 | Where to get it |
| --- | --- | --- |
| Mozia Core | 1.1.1 | source; build the Docker image locally (no published image) |
| CLI `mozia-cli` | 0.2.0 | `npm install -g mozia-cli@0.2.0` |
| JavaScript `@mozia/js` | 0.3.0 | `npm install @mozia/js@^0.3.0` |
| React Native `@mozia/react-native` | 0.2.0 | `npm install @mozia/react-native@^0.2.0` (with `@mozia/js` 0.3.0) |
| Flutter `mozia_flutter` | 0.2.0 | **not published** (not on pub.dev) |
| iOS (Swift Package) | 0.2.0 | **not published** (no public release tag) |
| Android `io.mozia:mozia-android` | 0.2.0 | **not published** (not on Maven Central; coordinates provisional) |
| Mozia Cloud | — | coming soon; not available |

The JavaScript and React Native SDKs work with Core 1.0.0 and 1.1.0: 1.1.0 changed no route,
header or response they use. 1.1.1 includes no SDK change; each of its changes reaches a
client as a status code and error body that already existed in 1.1.0, but the SDKs were not
re-verified against 1.1.1. Earlier releases: [Core 1.0 at a glance](/history/core-1-0).
