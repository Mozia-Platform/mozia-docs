# Roles & ACL

Mozia supports role-based permissions and per-record ACL.

## Roles

Define roles per app (e.g. `admin`, `editor`, `viewer`). Each role has scopes:

- `records.read`, `records.create`, `records.update`, `records.delete`
- `collections.read`, `collections.create`, etc.
- `files.read`, `files.upload`, `files.delete`
- `realtime.subscribe`
- `functions.invoke`

## App keys

App keys can be restricted by type (read-only, write) and scopes.

## Per-record ACL

Records can have an `acl` object:

```json
{
  "read": { "public": true },
  "write": { "users": [1, 2] }
}
```

- `read.public` — Anyone can read
- `read.users` — Only listed user IDs
- `write.users` — Only listed user IDs can update/delete

## Master key

The master app key bypasses ACL for admin operations.
