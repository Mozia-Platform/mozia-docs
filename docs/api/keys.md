# API — Keys

| Method | Path |
| --- | --- |
| `GET` | `/api/apps/{app}/keys` |
| `POST` | `/api/apps/{app}/keys` |
| `POST` | `/api/apps/{app}/keys/{appKey}/regenerate` |
| `POST` | `/api/apps/{app}/keys/{appKey}/revoke` |

Key management is performed with a signed-in dashboard session (**Settings → Security &
Keys**) or with a `master_key` sent as **`X-Mozia-Api-Key`**. These routes do not read
`X-Mozia-App-Key`: a request carrying only that header answers `401 UNAUTHENTICATED`, and
a key type without the `keys.manage` capability (anything but `master_key` and `admin`) is
refused.

All four routes, the listing included, require the **`keys.manage`** permission for a
dashboard user: the app owner and the Admin role have it. Other members get `403` and do
not see key names or hints.

## Managing keys (Core 1.1.2)

::: info Core 1.1.2 (not yet released)
Core 1.1.x does not include team membership management; an app is managed by its owner and
platform super admins. The role rules below apply to member records if they exist (for
example, created directly in the database), and are enforced as described.

**Master keys.** A Dashboard member (the Dashboard, a Dashboard session or Sanctum token,
the CLI) needs `keys.manage` for every key route, and to create, rotate or revoke a
`master_key` must also be the app's **owner**, a member of the app's **system Admin role**
(the role Mozia creates with every app, slug `admin`) that still grants `keys.manage`, or a
**super admin**. A custom role is never the system Admin role, whatever its name or
permissions. Anyone else gets `403 FORBIDDEN`, "Only the app owner or a member of the
system Admin role can create a master key." (`rotate` or `revoke` for those routes).
The system Admin role is recognised by its slug `admin`: renaming that slug removes
master-key management and DevTools bodies from its members (the check fails closed), while
the owner keeps them.

**With an API key:**

- only a master key creates, rotates or revokes a master key;
- any other key a key creates or rotates must have capabilities that are a **subset of the
  caller's own** (its type narrowed by its `scopes`), and a key revokes only keys whose
  every capability it holds;
- a key with an expiry, the master key included, creates or rotates only keys that
  **expire no later than it does**; omitting `expires_at` or sending `null` asks for a key
  that never expires and is refused. Rotation copies the old key's type, scopes and expiry.

Each refusal is `403 FORBIDDEN`. Listing keys is unchanged.
:::

## Keys a new app gets

Creating an app issues **one** public key, named **Default client key** (`client_key`),
and returns its value once: on the Dashboard's **App created** screen, in
`data.initial_keys` of [`POST /api/apps`](/api/apps#create), and on standard output of
[`mozia apps create`](/sdks/cli#app-keys). A secret **Server key** (`rest_api_key`) is
added only when you ask for it: `"with_server_key": true`, the Dashboard's **Also create a
server key** checkbox, or `mozia apps create --with-server-key`. No other key, and never a
`master_key`, is created automatically.

## Generate

```bash
curl -s -X POST http://127.0.0.1:8080/api/apps/1/keys \
  -H "X-Mozia-Api-Key: MASTER_KEY" \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"key_type":"client_key","name":"iOS app"}'
```

```json
{
  "success": true,
  "data": {
    "key": { "id": 7, "name": "iOS app", "key_type": "client_key",
             "key_hint": "mz_client_…4f2a", "hash_only": true, "status": "active" },
    "raw_key": "...",
    "warning": "Store this key securely. It will not be shown again."
  }
}
```

`name` is optional (at most 100 characters); without it the key is named after its type.
Several keys of one type may exist side by side. `key` is shortened above; it also carries
`scopes`, `expires_at`, `last_used_at` and the other metadata the listing returns.

::: danger The value is returned once
Mozia stores a **hash** of each key it issues, never the value. `raw_key` appears only in
the response that creates or rotates the key; there is no endpoint that reveals it later.
`GET /api/apps/{app}/keys` returns **metadata only**: name, type, the fingerprint
`key_hint` (type prefix and last four characters), `status` (`active`, `expired` or
`revoked`), scopes and timestamps. Copy `raw_key` immediately. If you lose it, rotate the
key.
:::

## Types

| Type | Secret? | May |
| --- | --- | --- |
| `client_key`, `javascript_key`, `dotnet_key` | no | Read collections and records, only in collections that grant public-key read; realtime subscribe; analytics events. Never write. The three types are identical; the name is a label. |
| `rest_api_key` | **yes** | Create, read, update and delete collections, records and files; analytics; installations; realtime; `push/send` (which answers `501`). Not keys, roles or app settings. |
| `write` | **yes** | As `rest_api_key`, without deleting collections or sending push |
| `read` | **yes** | Read only: app, collections, records, files, analytics, installations; realtime |
| `admin` | **yes** | Everything `rest_api_key` may, plus app settings and deletion, roles, keys and app-user sessions. Bound by record ACLs on read, like `rest_api_key`. |
| `master_key` | **yes** | The same routes as `admin`, and it reads every record regardless of record ACL: it **bypasses access rules**. |
| `file_key` | **yes** | Files only (read, upload, delete) |
| `webhook_key` | **yes** | Nothing. Core has no outbound webhooks, so this type authorizes no route. |

No key type may manage or invoke Cloud Code, use DevTools, or act as an app user
(`auth/me` and `auth/logout` need a session token). App-user signup and login need no key.
A key created with `scopes` holds only the capabilities that are both in its type and in
its scopes.

Public keys are built into every client and can be read out of it; they identify the app,
and the collection grants decide what they may read. Secret keys are **server-side only**.

Never ship a secret type in a client binary — it can be read out, and `rest_api_key`,
`write`, `admin` and `master_key` may update or delete any record in the app.

## What a key reads

A key first passes the **collection gate**, then the **record ACL**.

| Key | Collections | Records it reads |
| --- | --- | --- |
| Public key (`client_key`, `javascript_key`, `dotnet_key`) | only collections whose `public_key_permissions.read` is `true` | only records whose ACL has **no `read` grant** |
| Any other non-master key (`rest_api_key`, `write`, `read`, `admin`) | every collection of the app | only records whose ACL has **no `read` grant** |
| `master_key` | every collection | **every record**, whatever its ACL |

"No `read` grant" means the record has no ACL, or an ACL without a `read` entry.
`read.public: true` **is** a grant, so a record marked public is not returned to public or
other non-master keys by show, listing, search or `?include=`. Their realtime
subscriptions do receive such records, a known inconsistency in Core 1.1.1.

Since Core 1.1.1, every record an app user creates is stored with a `read` grant
(owner-only when the client sends no ACL). Non-master keys therefore get `404` for **every
record an app user created**, and their listings leave such records out. In 1.1.1 only the
master key reads them. Records your backend writes with a key keep the ACL it sends; with
no `read` grant they are readable by every key and by every app user the collection lets
read.

**Writes are not limited the same way.** A key holding `records.update` or
`records.delete` may update or delete **any** record of the app, whatever its ACL. In Core
1.1.1 the update response returns the full record; Core 1.1.2 (not yet released) returns a
receipt instead when the key may not read the record
([Write responses](/api/records#write-responses-core-1-1-2)). A record written with a key
has no app-user owner (`created_by` is empty), and a key cannot act on behalf of an app
user.

An `application_id` entry, which apps created before Core 1.1.0 have, is an identifier,
not a credential. It cannot be revoked or rotated (`422`).

## Rotate and revoke

Rotating (`regenerate`) issues a new value, returned once as `raw_key`, and **invalidates
the old one** immediately, in one transaction: if the new key cannot be created, the old
one stays valid. Name, scopes and expiry carry over. Rotating a key that is already
revoked or rotated answers `409` and creates nothing. Revoking disables the key.

Revoking or rotating a key stops the requests and realtime subscriptions authenticated
**by that key**. It does not sign app users out: sessions are independent of keys
([Sessions and keys](/guide/security#sessions-and-keys)).

## Keys created before Core 1.1.0

Keys issued by Core 1.0.x keep working after the upgrade, with their ids, types, scopes,
expiry and revocation unchanged. Each one gets a fingerprint, and the listing reports
`hash_only: false` for it: the database still holds a plaintext copy of its value until the
operator removes those copies ([Legacy key values](/guide/operations#legacy-key-values)).
Core 1.0.x also created a set of eight keys with every new app; they stay until you revoke
them.
