# Known limitations

Limits of the upcoming Core 1.2.0 (not yet published; 1.1.2 is the last published release)
that you should plan around. Excluded features
are listed under [Supported features](/guide/features#excluded-from-mozia-core).

## Platform

- **PostgreSQL 16 is fully supported, including upgrades.** The last published release, 1.1.2,
  supports PostgreSQL 16 only; the upcoming Core 1.2.0 adds MySQL 8.4 and MariaDB 10.11 / 11.4
  as supported engines for **fresh installations only** — there is no upgrade or migration path
  from an existing PostgreSQL deployment.
  Core 1.0.0 was qualified on PostgreSQL 16 with PHP 8.2 and 8.4. Other PostgreSQL majors work but are not qualified;
  `mozia:deployment-check` warns on them. PHP 8.3 (the Docker image's version) is not
  separately tested.
- **Fresh installations only.** Upgrading an earlier build is possible but not certified.
- **Shared hosting is not certified.**
- Apache, and proxies or load balancers in front of Mozia, are untested. The Docker image's
  nginx configuration was tested.

## Data and queries

- **Per-collection partitions are for new collections only.** Collections created before
  1.1.0 keep their records in the default partition, and Core does not move them. Creating
  a collection briefly locks the records table (at most a few seconds), and deleting one
  leaves its empty partition in place. Do not create or drop partitions by hand.
- **Collation pinning** (contract clause C5.3) is not implemented.
- **`$regex`** uses PostgreSQL's dialect, at most 256 characters, no backreferences, and a
  2-second limit per query.
- **Cursors are not signed** and do not record the filter. Reuse a cursor only with the same
  `where` and `order`. A misused cursor never reveals records the caller may not read.
- **Search** is a substring match over record JSON (keys included), not full-text, with no
  ranking or index. It is on for every app, with no per-app switch. Since 1.1.2 it shares the
  records routes' SDK rate limit. Records with hidden fields cost more to match, and a
  dotted or malformed hidden-field entry can hide more from search than from the record
  body.
- **No concurrency control.** No record version, ETag or `If-Match`, no atomic increment, no
  batch API, no multi-record transaction and no unique constraint on `data` fields. Two
  concurrent updates of the same key, or of the ACL (which is replaced whole), end with the
  later one. Since 1.1.2 concurrent updates of different keys both survive.
- **No server-only or immutable fields.** Core sets only `created_by`, `created_at` and
  `updated_at`; every value in `data` is what the writing client sent.
- **Relations are never cascaded or cleared.** Since 1.1.2 every stored `on_delete` rule is
  enforced as restrict (`409 RELATION_DELETE_RESTRICTED`) and new or changed rules are
  refused with `422`; a relation field without a rule leaves dangling ids when its target
  is deleted. Relations to `app_users` are not enforced, and the reference check is not
  indexed.
- **Objects with keys `"0"` … `"n-1"`, and `{}`, come back as lists.** In record `data`, at
  any depth, such an object is stored and returned as the list of its values, and `data`
  is `[]` when every field is hidden from the caller
  ([Response shapes](/api/records#response-shapes)). Other numeric keys are kept since
  1.1.2. Use non-numeric keys (for example `"k0"`).

## Files

- **50 MiB per file.** No file-type allowlist: any content type is stored as uploaded.
- Files on S3-compatible storage are not included in `mozia:backup`; back them up with
  your storage provider.

## Realtime

- **Beta.** Best effort, at most once. Events during a transport outage are dropped, not
  buffered, and there is no ordering guarantee. Query again when a subscription starts and
  after reconnecting, and treat events as hints.
- Public and non-master keys receive records with `read.public: true` over realtime,
  although REST does not return those records to them.

## Operations

- **Nothing is pruned by default.** Request logs, expired sessions and tokens, failed jobs
  and record version history grow until you configure retention.
- Record version history is written by a queued job and stays empty without a queue worker
  (unless `QUEUE_CONNECTION=sync`). Core has no command to prune it. It is **not an audit
  trail**: it names the record's creator as the actor and can hold a later state than the
  write it describes ([Time Travel](/devtools/time-travel)).
- Backups and restores are PostgreSQL-only, and the original `APP_KEY` is required to
  restore.

## Access

- **One operator per app.** An app is managed by its owner and by platform administrators;
  there is no way yet to add another dashboard account to an app.
- **API key headers differ by route.** Management routes read `X-Mozia-Api-Key` only. See
  [Authentication](/guide/authentication#headers).
- **Non-master keys do not read app-user records.** Every key except `master_key` reads only
  records with no `read` grant, and every record an app user creates has one
  ([What a key reads](/api/keys#what-a-key-reads)).
- **Open signup.** Anyone who knows the app id can create an app user; there is no switch,
  and email verification is not required to act.
- **No app-user disable, ban or delete**, and **no app-user roles or groups**
  ([What stays your application's job](/guide/security#what-stays-your-application-s-job)).

## SDKs

- No SDK is part of the Mozia Core support contract. The SDKs that ship with Core 1.2.0 —
  `@mozia/js` 0.4.0, `@mozia/react-native` 0.3.0, `mozia-cli` 0.2.0, and the Flutter, iOS and
  Android SDKs 1.1.0 — are **publishing at launch** (not yet on npm, pub.dev, Maven Central or
  as a Swift package tag). See [SDK status](/sdks/).
