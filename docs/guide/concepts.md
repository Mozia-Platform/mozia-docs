# Core concepts

Six things. Once these are clear, the rest of the API follows.

## Apps

An **app** is a tenant. Collections, app users, keys and files all belong to one app, and
nothing crosses between apps. Every runtime endpoint is namespaced under
`/api/apps/{app}`.

An app is operated by **its owner and by platform administrators**. There is no dashboard
screen, API endpoint or command yet to add another existing dashboard account to an app;
team membership is not part of Mozia Core 1.1.

## Collections

A **collection** is a named set of records with typed fields, declared under
`schema.fields`. The field types are `string`, `text`, `number`, `integer`, `boolean`,
`array`, `object`, `date` and `relation`. Types are not decoration: queries respect them,
so a boolean field never matches the string that spells it. See
[Data](/guide/data#typed-equality).

Good practice:

- Use **plural** names for collections (`posts`, `comments`), one collection per kind of thing.
- Keep `data` shallow where you can; nested objects are queryable with dot notation
  ([Data](/guide/data#logical-operators-and-nested-fields)), but flat fields are simpler to
  filter, sort and index.
- Each collection has a numeric `id`. REST and SDK record calls take that id; realtime
  subscriptions take the collection **name**.

## Records

A **record** is one row in a collection. Its payload lives under `data`:

```json
{ "id": 1, "collection_id": 2, "data": { "title": "Hello", "count": 7, "flag": true } }
```

Writes send the same shape: `{"data": { ... }}`. A record also carries its optional `acl`,
`created_by`, `created_at` and `updated_at`. Core sets `created_by`, `created_at` and
`updated_at` itself; everything in `data` is whatever the writing client sent. `acl` and
`created_by` are returned only to the record's creator, to secret and master keys, and to
dashboard members who may change the ACL; public keys and other app users never see them.

Core also queues a **version history** row for each create, update and delete. It is
readable only through [Time Travel](/devtools/time-travel), with DevTools enabled (they are
off by default), and it is **not an audit trail**: a row names the record's creator as the
actor, not whoever made the change, and because a queued worker writes it later it can hold
a later state than the write it describes (nothing is written until a queue worker runs).

## App users

An **app user** belongs to your application — the people who use the thing you are
building. They sign up through `/api/apps/{app}/auth/signup` and receive a
**session token**.

They are separate from **dashboard accounts**. The first dashboard account is the platform
administrator, created once from the server's shell with `php artisan
mozia:bootstrap-admin`; public dashboard registration is **off** by default. A dashboard
account administers the platform; an app user is data inside an app. Keeping them apart is
why a leaked app-user password cannot touch your dashboard.

## ACL and roles

Access is **closed by default**. A newly created collection grants nothing — not to app
users, not to public keys. Each is granted independently:

| Principal | Granted by | Default |
| --- | --- | --- |
| App users | `app_user_permissions` on the collection: `read`, `create`, `update`, `delete` | nothing |
| Public keys | `public_key_permissions` on the collection: **`read` only** | nothing |

App-user grants are per operation. **Granting read and create does not imply delete.**
Public keys can only ever be granted read; a request to grant them `create`, `update` or
`delete` is refused with `422`. Server-side secret keys (`rest_api_key`, `master_key` and the
other secret types) are not subject to these collection grants and reach every collection,
but every key except `master_key` still reads only records with no `read` grant
([What a key reads](/api/keys#what-a-key-reads)).

### Record and field ACLs

Inside a granted collection, each record may carry an `acl`:

```json
{
  "read":  { "public": false, "app_users": [12, 15] },
  "write": { "app_users": [12] },
  "field_access": { "hidden_fields": { "app_users": { "15": ["salary"] } } }
}
```

- A record an app user creates **without** an `acl` is owner-scoped: only its creator may
  read or write it.
- `field_access.hidden_fields` withholds named fields from named principals. A hidden field
  is removed from the response, and it cannot be filtered or sorted on by that principal,
  so it is not inferable through queries, counts or cursors.
- Only a record's creator can change its `acl`.
- `read.public`, `read.app_users` / `write.app_users` (app user ids), `read.dashboard_users` /
  `write.dashboard_users` (dashboard account ids) and `read.roles` / `write.roles` (dashboard
  roles) are the grant keys.

::: warning The bare `users` key grants nobody
Dashboard accounts and app users have separate id sequences that overlap, so a bare number in
`users` cannot say which of the two it meant. Entries still using it grant no access and must be
rewritten to `app_users` or `dashboard_users`. A record's creator keeps access either way —
ownership is tracked by `created_by`, not by the ACL. File ACLs still accept `users`: they are
only matched against app user ids.

`field_access.hidden_fields` and `field_access.readonly_fields` are the exception, and go the
other way. They are *restrictions*, not grants: a legacy `users` entry there still applies, to
**both** id spaces, because ignoring it would expose a field that was being redacted. The effect
is over-redaction, never over-exposure.
:::

A hidden field is also removed from search matching, and an `app_users` relation pulled in with
`?include=` returns only `name` to app-user sessions and public keys; `email` goes only to
secret and master keys and to dashboard members allowed to read the app's users. In Core 1.1.2
(not yet released) app-user sessions and public keys get no name either: every included app
user other than the caller's own entry is `{id, app_id, data: {}, created_at: null,
updated_at: null}`, whether the id exists or not
([Response shapes](/api/records#response-shapes)).

**Roles** are defined per app (for example `admin`, `editor`, `viewer`) and are **dashboard
roles**: each carries scopes such as `records.read`, `records.create` or `files.upload` for the
dashboard accounts that hold it. **App users have no roles or groups.** In a record ACL,
`read.roles`, `write.roles` and `field_access.*.roles` are evaluated for dashboard accounts
only; for an app user they grant nothing. To share a record with several app users, list each
id under `read.app_users` / `write.app_users`.

A request that is not permitted answers **`404`**, not `403`, so that the existence of a
collection is not disclosed to a principal with no access to it. If an operation you
expected to work returns `404`, check the grant before suspecting the record is missing.

## API keys

Keys are typed, and the type decides what the key may do.

| Type | Secret? | Use |
| --- | --- | --- |
| `client_key`, `javascript_key`, `dotnet_key` | no | In browsers and mobile apps. Public by design. |
| `rest_api_key`, `write`, `read`, `admin`, `master_key`, `webhook_key`, `file_key` | **yes** | **Server-side only.** |

A public key is never authorised to write a record. Client writes need an app-user session
token in addition to the public key; server-side writes use a secret key.

A new app gets one public **Default client key**; a secret server key only when you ask for
one ([Keys](/api/keys#keys-a-new-app-gets)).

**A key's value is returned exactly once**, in the response that creates it, as `raw_key`.
Listing keys returns metadata only. If you lose it, regenerate — which invalidates the
old value.
