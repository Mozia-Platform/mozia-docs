# Access Policy

::: tip BETA — opt-in
`access_policy` is a **BETA**, opt-in capability (Core 1.7.0+). A collection without an
`access_policy` behaves exactly as before: when the policy is `null` the behaviour is
byte-identical to Core 1.6.2, so existing apps are unaffected. It is managed through the
Collections **API**, the **CLI** (`mozia collections create/update --config`), and — since Core
**1.7.1** — a dedicated **Dashboard editor** on the collection page (set the parent relation field,
the create-child permission, the client-read-ACL handling, and the exposed author, with inline
validation).
:::

An **access policy** lets a child collection derive its read access from a parent record,
and lets the server assign and expose a record's author. It is generic, not chat-specific:
the same configuration serves comments under posts, tasks under projects, or line items
under orders.

Without a policy, each record stands alone and is governed only by its own record ACL (see
[record and field ACLs](/guide/concepts#record-and-field-acls)). With one, a child record's
read access is **the parent's current read rule AND the child's own narrowing** — revoke a
reader on the parent and that reader loses the children too, with no per-child rewrite.

## Shape

A collection may carry a nullable `access_policy` object, set when the collection is created
or updated (`POST` / `PUT /api/apps/{app}/collections/{collection}`; see
[API — Collections](/api/collections), or `mozia collections create/update --config`).
Version 1:

```json
{
  "version": 1,
  "parent": {
    "field": "room",
    "create_child": "read",
    "child_read_acl": "reject"
  },
  "author": {
    "expose": true,
    "field": "sender"
  },
  "manage": "creator"
}
```

Both `parent` and `author` are optional; a policy may set either or both.

### `parent` — derived read access

| Key | Values | Meaning |
|---|---|---|
| `field` | a field name | A **required** relation field with `mode: "one"` on this collection, targeting the parent record collection. Clients send `parent.field`; the server resolves the parent collection id. Its `on_delete` must be `restrict` or `cascade` (`nullify` is refused). |
| `create_child` | `read` \| `write` \| `acl` | Which grant on the parent lets a principal create a child: parent-readers, parent-writers, or parent ACL managers. |
| `child_read_acl` | `reject` \| `narrow` | `reject`: a child carries no own `acl.read`; read is purely inherited. `narrow`: a child may further **narrow** (never widen) the inherited read. |

Only **one level** of inheritance is allowed: the parent collection must not itself inherit.

### `author` — server-assigned author

| Key | Values | Meaning |
|---|---|---|
| `expose` | `true` \| `false` | When `true`, reader-visible records carry a top-level `author` object `{ "id", "name" }` (`name` may be `null`). |
| `field` | a field name | A relation field to `app_users` the **server** assigns on create, from the authenticated user. |

The server sets the author field itself, so a client cannot forge it: a non-identity
sender id is never authoritative.

### `manage`

`manage` must be `"creator"` (the default). `creator_and_acl` delegated membership
management is **not yet supported** and is refused `422` at save time.

## Create and update errors

When a collection has a `reject` parent policy and/or an exposed author, record writes are
checked against the policy:

| Status / code | When |
|---|---|
| `403 PARENT_FORBIDDEN` | The caller lacks the parent's `create_child` grant (for example a read-only member of the parent trying to create a child under a `write` policy). |
| `422 ACL_INHERITED` | A client sent `acl.read` on a child of a `reject`-policy collection. Read is inherited; `acl.read` may not be set there. |
| `422 FIELD_SERVER_ASSIGNED` | A client tried to set the `author.field` value itself. The server assigns it. |
| `422 PARENT_IMMUTABLE` | An update tried to change the parent field. It is fixed at create (sending the same value is accepted). |

A malformed `access_policy` (wrong version, unknown keys, a `parent.field` that is not a
required one-relation, a parent that already inherits, and so on) is refused `422` on the
collection write, with the field error under `access_policy`. At runtime a policy that
cannot be parsed **fails closed** — app users and public keys are denied every action on the
collection rather than silently widening access.

## Reading a record's author

When `author.expose` is `true`, a reader-visible record gains a top-level `author`:

```json
{
  "id": 42,
  "collection_id": 7,
  "data": { "body": "hello" },
  "author": { "id": 5, "name": "Mo" },
  "created_at": "2026-12-20T10:00:00.000000Z",
  "updated_at": "2026-12-20T10:00:00.000000Z"
}
```

`author` is `null` for records written by a server key or the dashboard, or whose author
account was deleted, and is absent entirely when the collection exposes no author. The
`@mozia/js` SDK types this as `MoziaRecord.author?: RecordAuthor | null`.

## A `narrow` policy on a public-readable collection

`narrow` lets a child add its own `acl.read` on top of the inherited rule, but a child that
sets **no** `acl.read` inherits only the parent's rule. If such a collection also grants
`public_key_permissions.read`, every child without an explicit read ACL is reachable by any
public app-key holder — the inherited parent rule does not substitute for a child ACL under
`narrow`. On a collection that public keys may read, prefer `reject` (read is purely
inherited and cannot be left open), or set an explicit child read ACL on every record.

## Backward compatibility

`access_policy` is additive and opt-in. A collection created or left without one is governed
only by its own permissions and per-record ACL, exactly as in Core 1.6.2. Adopt it per
collection, when you want parent-derived read access or a tamper-proof author.
