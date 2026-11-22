# Roles & ACL

Mozia supports role-based permissions and per-record ACL.

## Roles

Define roles per app (e.g. `admin`, `editor`, `viewer`). Each role has scopes:

- `records.read`, `records.create`, `records.update`, `records.delete`
- `collections.read`, `collections.create`, etc.
- `files.read`, `files.upload`, `files.delete`
- `realtime.subscribe`
- `functions.invoke` (Cloud Code is excluded from Core 1.0; invoking answers `503`)

## App keys

App keys can be restricted by type (read-only, write) and scopes.

## Per-record ACL

Records can have an `acl` object:

```json
{
  "read": { "public": true },
  "write": { "app_users": [1, 2] }
}
```

- `read.public` — Anyone can read
- `read.app_users` / `write.app_users` — Only the listed **app user** ids (`app_users.id`)
- `read.dashboard_users` / `write.dashboard_users` — Only the listed **dashboard member**
  ids (`users.id`)
- `read.roles` / `write.roles` — Only the listed app roles

::: warning The bare `users` key grants nobody
Dashboard members and app users have separate id sequences that overlap, so a bare
number in `users` cannot say which of the two it meant. Entries still using it grant no
access and must be rewritten to `app_users` or `dashboard_users`. A record's creator
keeps access either way — ownership is tracked by `created_by`, not by the ACL.

File ACLs are unaffected and still accept `users`: they are only ever matched against
app user ids.

`field_access.hidden_fields` and `field_access.readonly_fields` are the exception, and
they go the other way. Those are *restrictions*, not grants: a legacy `users` entry
there still applies, to **both** id spaces, because ignoring it would expose a field
that was being redacted. The effect is over-redaction, never over-exposure. Migrate it
to `app_users` or `dashboard_users` to restrict exactly one principal.
:::

A hidden field is hidden everywhere, not only in the response body. It is also removed
from `where`, `order` and cursor pagination — a query naming it is refused with 422 —
and from search matching, so a record whose only match is in a redacted field is not a
hit. Otherwise the count, the ordering and the cursor would each answer questions about
a value the caller may not read. An `app_users` relation pulled in with `?include=`
likewise returns only `name` to an app-user session; `email` goes to dashboard and
server-side principals.

## Master key

The master app key bypasses ACL for admin operations.
