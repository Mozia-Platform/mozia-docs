# ACL (Access Control)

Mozia supports role-based permissions and per-record ACL.

## App keys

API keys can be:

- **Master key** — Full access, bypasses ACL
- **Read-only** — GET only
- **Scoped** — Specific permissions (e.g. `records.read`, `records.create`)

## Per-record ACL

Records can have an `acl` object:

```json
{
  "read": { "public": true },
  "write": { "users": [1, 2] }
}
```

- `read.public: true` — Anyone can read
- `read.users` — Only listed user IDs
- `write.users` — Only listed user IDs can update/delete

## App users

When using `withSession(sessionToken)`, requests are made as that app user. ACL checks apply.

## Roles

Define roles per app (admin, editor, viewer). Each role has scopes. Assign roles to app users.
