# Security

Defaults Core ships with, and the checks that stay your responsibility.

## Safe by default

- **No default login.** The first administrator is created once from the shell
  (`mozia:bootstrap-admin`); the seeder creates nothing outside `local` and `testing`.
- **Dashboard registration off.** `/register` answers `404` until
  `MOZIA_REGISTRATION_ENABLED=true`.
- **Collections closed.** A new collection grants nothing to app users or public keys, and
  a refused request answers `404` so the collection's existence is not disclosed.
- **Public keys are read-only,** and only where a collection grants public read. There they
  read only records with no `read` grant, so never a record an app user created.
- **Keys are stored as hashes and shown once.** A new app gets one public key and no
  secret key unless you ask for one ([App keys](#app-keys)).
- **CLI login is held to the Dashboard's rules.** An account with two-factor authentication
  must also give a code or a recovery code. CLI tokens expire (`MOZIA_CLI_TOKEN_TTL_DAYS`,
  default 30 days) and are revoked when the password changes or is reset, and when
  two-factor authentication is confirmed ([CLI tokens](#cli-tokens)).
- **Credentials never cross origins.** CORS never allows credentials; set
  `MOZIA_CORS_ALLOWED_ORIGINS` to restrict which browser origins may read responses.
- **Bounded queries.** `$regex` is length-limited, refuses backreferences and runs under a
  time limit. No error response contains SQL.
- **Unsupported features refuse.** Push, Cloud Code and Payments answer with explicit codes
  rather than half-working.

## App keys

### Public and server-side credentials

| Kind | Types | Where it belongs |
| --- | --- | --- |
| **Public** | `client_key`, `javascript_key`, `dotnet_key` | In browsers and mobile apps. Anyone can read it out of the app, so it is not a secret: it identifies the app, and collection grants decide what it may read. It never writes. |
| **Secret** | `rest_api_key`, `write`, `read`, `admin`, `file_key`, `webhook_key`, `master_key` | On your servers only: a secret store or environment variables, never client code. |

`master_key` **bypasses access rules**: it reads every record regardless of record ACL and
manages keys, roles, settings and sessions. Create one only for a backend that needs it.
Every other key reads only records with no `read` grant, which since Core 1.1.1 excludes every
record an app user created; a backend that must read those needs the master key
([What a key reads](/api/keys#what-a-key-reads)).
What each type may do is listed under [Keys](/api/keys#types).

### How keys are issued (Core 1.1.0)

- **A new app gets one public key**, the **Default client key**. A secret **Server key**
  (`rest_api_key`) is created only on request: the Dashboard's **Also create a server
  key** checkbox, `"with_server_key": true` on `POST /api/apps`, or
  `mozia apps create --with-server-key`. No `master_key` is ever created automatically.
- **Values are shown once:** on the Dashboard's **App created** screen, in
  `data.initial_keys` of `POST /api/apps`, on standard output of `mozia apps create`, and
  as `raw_key` when a key is generated or rotated.
- **Only a hash is stored.** There is no reveal button and no endpoint that returns a value
  later. Listings show a name and a fingerprint (`mz_rest_…9c1e`), never the value.
- **A lost value is rotated, not recovered.** **Settings → Security & Keys → Rotate** issues
  a new value once and invalidates the old one at once. **Generate New Key** adds a named
  key; **Revoke** disables one.
- **Only `keys.manage` sees keys.** Listing, generating, rotating and revoking all need it.
  The app owner and the Admin role have it; other members see no key names or fingerprints.
- **Key values stay out of logs.** Request logs redact the `X-Mozia-App-Key` header, the
  `raw_key` field and every `mz_…` value.

### Credentials from before 1.1.0

An installation that ran Core 1.0.x keeps two kinds of old credential data until you
remove it:

- **Plaintext copies of its keys.** Keys created before 1.1.0 keep working, and the
  database keeps a copy of each value until you run `mozia:keys:purge-plaintext`
  ([Legacy key values](/guide/operations#legacy-key-values)). Every backup taken before
  then contains those values.
- **Key values in request logs.** Old API request-log rows can hold the values of public,
  `file_key` and `webhook_key` keys sent in `X-Mozia-App-Key`
  ([Request logs from before 1.1.0](/guide/operations#request-logs-from-before-1-1-0)).

Treat old backups as secret, rotate any secret key that may have been exposed, and revoke
keys you do not use; Core 1.0.x created eight with every app.

## Sessions and keys

- **App keys identify the app.** A public key is built into every client and can be read
  out of it. Signup and login do not require a key.
- **App-user sessions are independent bearer credentials.** A valid
  `X-Mozia-Session-Token` authenticates on its own and carries exactly that user's rights.
  No key is attached to a session.
- **Revoking or rotating a key does not sign anyone out.** It stops requests and realtime
  subscriptions authenticated *by that key*. Sessions keep working.
- **To cut off a user, revoke their sessions.** Revoked sessions answer `401` at once and
  lose their realtime subscriptions.
  - One session: `POST /api/apps/{app}/sessions/{appSession}/revoke`, or
    **Settings → Sessions & Installations**.
  - Every session the user holds on the app: **Sign out everywhere** on **App users**, or
    `POST /api/apps/{app}/app-users/{appUser}/sessions/revoke`, which answers
    `{"success": true, "data": {"app_user_id": 42, "revoked_sessions": 3}}`.

  Both need the `sessions.revoke` permission (the app owner and the Admin role have it)
  or a `master_key` in `X-Mozia-Api-Key`.
- **Signing out does not disable the account.** The user can sign in again with their
  password. App users belong to one app, so other apps are not affected. Core has no way
  yet to disable or ban an app user.

## What stays your application's job

Core enforces who the caller is, the collection grants, record ACLs, hidden fields and rate
limits. It does not run your business rules: Cloud Code is disabled, there are no outbound
webhooks, and in Core 1.1.2:

- **Signup is open.** Anyone who knows the app id can create an app user; there is no
  switch or allow-list, and email verification is not required to sign in or act. A grant
  to every app user is a grant to anyone who signs up.
- **App users cannot be disabled, banned or deleted.** Revoking their sessions signs them
  out; they can sign in again.
- **App users have no roles or groups.** Memberships (a team, a conversation) are your
  data; share a record by listing app-user ids in its ACL.
- **Values in `data` are what the client sent.** An author field such as `user_id` is not
  checked, so an app user can claim to be anyone. Core sets only `created_by`,
  `created_at` and `updated_at`, and readers other than the creator, server keys and
  managing dashboard members do not see `created_by`. There are no server-only or
  immutable fields.
- **No concurrency control.** There are no atomic increments, transactions, conditional
  updates (`If-Match`) or batch writes. Two concurrent updates to one record can lose one
  of them; a counter kept in a record is not reliable.

### Trusted backend pattern

To enforce a rule Core does not express, make your own backend the only writer of the
collection. This is a **design recommendation, not a production-proven recipe**: test it
against your own policy.

1. Grant app users **read only** on the collection (`app_user_permissions: {"read": true}`,
   no `create`, `update` or `delete`). Clients keep reading and subscribing directly.
2. Clients send their intent to your backend with their session token.
3. Your backend verifies the user with `GET /api/apps/{app}/auth/me` and that token in
   `X-Mozia-Session-Token`, and uses the `id` Core returns, never one the client sends.
4. Your backend checks its own rules (membership, stock, status), then writes the record
   with a server key, stamping the author into `data` and setting the ACL, for example
   `{"read": {"app_users": [<member ids>]}, "write": {"app_users": []}}`.

Limits to plan for:

- It protects only records your backend writes, and only while the collection grants app
  users no `create`, `update` or `delete`. A record an app user created stays readable and
  writable by its creator.
- A key write leaves `created_by` empty, so readers trust the author field only because no
  client can write the collection.
- Since Core 1.1.1 a key other than `master_key` reads only records with no `read` grant
  ([What a key reads](/api/keys#what-a-key-reads)). A backend that must read or list the
  records it wrote with read grants needs the master key, which also manages keys and can
  delete the app: keep it on your server only.
- ACLs are per record and an ACL update replaces the whole ACL. A membership change means
  rewriting every affected record; serialise those writes per group in your backend and
  make them safe to re-run.

## CLI tokens

### Guarantees

**A recovery code is spent once, whichever way it is presented.** The Dashboard's
two-factor challenge and `mozia login` spend recovery codes through the same code path. It
locks the account's database row, reads the codes from the locked row, and replaces the
matched code before the lock is released. When the same code reaches both at the same
moment (two browser tabs, two CLI logins, or one of each), exactly one request succeeds.
The other is refused as an invalid recovery code: the browser stays on the challenge page,
signed out, and the CLI gets `422` with no token. Two different codes used at the same moment
both work, and each is replaced. If the database fails while a code is being spent, nothing
changes: the code stays valid and nobody is signed in.

**Confirming two-factor authentication ends password-only CLI sessions.** A `mozia-cli` token
issued before 2FA was confirmed was obtained with the password alone. When the account
confirms 2FA, every `mozia-cli` token of that account is deleted in the same database
transaction as the confirmation. A CLI login running at the same moment either finishes
first, in which case its token is deleted by the confirmation, or waits and must then give a
code. Generating the secret, a failed confirmation and a repeat confirmation of an account
already using 2FA revoke nothing. Other tokens, Dashboard sessions, the password and the
recovery codes are not touched. If the confirmation fails part-way, it is rolled back whole:
2FA stays unconfirmed and the tokens stay valid.

### Token abilities

A `mozia-cli` token is a Sanctum token with the ability `*`, and no route checks abilities.
It can do anything its Dashboard user can do through the API, in every app the user belongs
to, or in every app if the user is a super administrator. The `mozia` CLI uses only part of
that power. A copied token, for example from a CI log or a shared machine, gets all of it
until it expires (30 days by default) or is revoked. This section describes that exposure
and a possible narrower design. Mozia Core does not implement it.

Routes the CLI calls:

| Command | Route | Effect |
| --- | --- | --- |
| `login` / `logout` | `POST` / `DELETE /api/cli/token` | Obtain or revoke the token itself |
| `apps list` | `GET /api/apps` | Read |
| `apps create` | `POST /api/apps`, then `POST /api/apps/{app}/collections` for each template collection | Create an app; receives its first key values once |
| `collections list` | `GET /api/apps/{app}/collections` | Read |
| `collections create` | `POST /api/apps/{app}/collections` | Change the schema |
| `collections permissions` | `GET`, then `PUT /api/apps/{app}/collections/{collection}` | **Change who can read or write data** |
| `records query` / `records create` | `GET` / `POST /api/apps/{app}/collections/{collection}/records` | Read / write data |
| `keys list` | `GET /api/apps/{app}/keys` | Read key metadata (needs `keys.manage`) |
| `keys create` | `POST /api/apps/{app}/keys` | **Mint an app key of any type, including server-side keys** |
| `functions deploy` | `GET`, `POST /api/apps/{app}/functions`, and `PUT /api/apps/{app}/functions/{name}` to update an existing function | Deploy code (Mozia Core answers `503 CLOUD_CODE_DISABLED`) |
| `push send` | `POST /api/apps/{app}/push/send` | Send (Mozia Core answers `501 PUSH_UNAVAILABLE`) |

The token also reaches routes the CLI never calls. These include deleting or renaming an
app, regenerating and revoking keys, managing roles, sessions, hooks, plugins and
installations, deleting collections, rolling back collection migrations, updating and
deleting records, files, and the devtools routes (query explain, replay, API logs). The two
routes the CLI does call that matter most are `keys create` and `collections permissions`.
A stolen token can use them to mint a long-lived server-side key, or to open a collection,
and both outlive the token itself.

**Recommended design (not implemented).** Issue CLI tokens with explicit abilities instead
of `*`, and check them with Sanctum's `CheckAbilities` / `CheckForAnyAbility` middleware on
the Dashboard-user path of the API:

- `apps:read`, `collections:read`, `records:read`, `keys:read`: granted by default.
- `apps:write`, `collections:write`, `records:write`: granted by default. These are what
  `apps create`, `collections create` and `records create` need.
- `collections:permissions` and `keys:create`: privileged. Granted only when the login asks
  for them, for example `mozia login --allow keys,permissions`, and shown at login. Better
  still, give such a token a shorter lifetime.
- `functions:deploy` and `push:send`: privileged, for when those features exist.
- Everything else (deleting apps, rotating or revoking keys, roles, sessions, hooks,
  plugins, devtools): no CLI ability. These stay Dashboard-only until a command needs them.

`DELETE /api/cli/token` needs no ability: any CLI token may revoke itself.

**Backward compatibility.** Sanctum's `*` satisfies every ability check, so adding ability
checks alone changes nothing for tokens already issued. Each one keeps full access until it
expires, which takes at most the configured lifetime (30 days by default). Narrowing would
therefore roll out in three steps:

1. New logins get the narrow abilities.
2. Existing `*` tokens are allowed to run out, or an operator ends them at upgrade with
   `mozia:cli-tokens:expire --days=0`. That logs every CLI user out once.
3. After that, a `mozia-cli` token carrying `*` is refused outright.

A CLI version that does not ask for privileged abilities gets the default set. With it,
`keys create` and `collections permissions` answer `403` until the user logs in again
with those abilities. CI jobs that use a CLI token to mint keys would need the same
change. App keys, app-user tokens and other Sanctum tokens are not affected.

## Checklist

- [ ] `APP_DEBUG=false` in production. Debug output can expose configuration.
- [ ] `APP_KEY` generated once, stored in a secrets manager and in your secrets backup,
      never committed.
- [ ] `php artisan mozia:deployment-check` exits `0`.
- [ ] **No secret key type shipped in a client.** `rest_api_key`, `write`, `read`,
      `admin`, `master_key`, `webhook_key` and `file_key` are server-side only.
- [ ] No `master_key` unless a backend needs one; unused keys revoked; key management
      (`keys.manage`) limited to the people who need it.
- [ ] Collection grants reviewed: grant the narrowest set, and remember that read and
      create do **not** grant delete.
- [ ] Database credentials not reused from an example file, and the database reachable only
      from the application.
- [ ] HTTPS terminated in front of the app, `APP_URL` matching the public URL, and
      `SESSION_SECURE_COOKIE=true`.
- [ ] Upload body limits set in every layer in front of Mozia ([Files](/guide/files#size-limit)).
- [ ] Backups scheduled, verified, copied off-device encrypted, and a restore actually
      rehearsed ([Backup and restore](/guide/backup-restore)). Backups hold all your
      application data; store them like the database itself.
- [ ] Upgraded from 1.0.x? Plaintext key copies purged and old request logs pruned
      ([Credentials from before 1.1.0](#credentials-from-before-1-1-0)).
- [ ] Retention periods chosen deliberately ([Operations](/guide/operations#retention)).
- [ ] Public dashboard registration left off (`MOZIA_REGISTRATION_ENABLED` unset); the first
      administrator created with `mozia:bootstrap-admin`.
- [ ] DevTools off in production (`MOZIA_DEVTOOLS_ENABLED` unset).
- [ ] Queue workers running for `default` (and `realtime` if you run a transport), and the
      scheduler running every minute ([Operations](/guide/operations#workers-and-scheduler)).
- [ ] Monitoring in place for errors, queues, `failed_jobs`, PostgreSQL, Redis and disk
      ([Operations](/guide/operations#health)).

## Reporting a vulnerability

Follow `SECURITY.md` in the repository rather than opening a public issue.
