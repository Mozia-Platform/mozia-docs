# Authentication

Three headers, two kinds of identity.

## Headers

The two key headers are **not interchangeable**. Which one a route reads depends on the
route group:

| Routes | Credential | Notes |
| --- | --- | --- |
| `auth/*`, `collections` and `…/records`, `files`, `realtime/*`, `broadcasting/auth`, `search`, `analytics` | **`X-Mozia-App-Key`**, plus `X-Mozia-Session-Token` when acting as an app user | The canonical client header. These routes also accept the same key value under `X-Mozia-Api-Key`. |
| App management — `apps`, `keys`, `roles`, `sessions`, the admin `installations` management route, `plugins` — the server-key/dashboard-gated `push` send and provider routes, and the dashboard-only `functions`, `hooks`, `devtools` | **`X-Mozia-Api-Key`** with a secret key whose type allows the route (for example `master_key` for `keys`), **or** a signed-in dashboard session | `X-Mozia-App-Key` is **not** read here: a request carrying only it answers `401 UNAUTHENTICATED`. (Device self-registration at `/me/installation` is different — it uses the app-user session.) |

| Header | Carries |
| --- | --- |
| `X-Mozia-App-Key` | An app key — public (`client_key`, `javascript_key`, `dotnet_key`) in clients, secret on servers |
| `X-Mozia-Session-Token` | An app user's session, from `auth/login` or `auth/signup` |
| `X-Mozia-Api-Key` | A secret app key on management routes |

What each key **type** may do is fixed per type; see [Keys](/api/keys#types).

## Choosing a key type

| Key type | Ship in a client? | What it can do |
| --- | --- | --- |
| `client_key`, `javascript_key`, `dotnet_key` | Yes | Read records **in collections opened to public keys**, and there only records with no `read` grant (never a record an app user created); write analytics; subscribe to realtime. **No writes, no uploads.** |
| `rest_api_key`, `write`, `admin`, `master_key` | **No — server only** | Record and file writes across the app, without per-user ACL. Only `master_key` reads records that carry a `read` grant ([What a key reads](/api/keys#what-a-key-reads)) |
| `read`, `file_key`, `webhook_key` | **No — server only** | `read`: read-only access; `file_key`: files only; `webhook_key`: nothing |

::: danger Never ship a secret key in a client
A key compiled into a mobile app or served in a JavaScript bundle is public: it can be read from
the bundle, a decompiled binary or network traffic. `rest_api_key`, `write`, `admin` and
`master_key` can overwrite or delete every record in the app, so a leaked one is a full data
breach. Client applications use a public key
plus an app-user session token.
:::

A public key alone cannot create, update or delete records or upload files (`403`), and cannot
read a collection that has not been opened to public keys (`404`, the same answer as for a
collection that does not exist). Nothing is readable by default: open a collection with
`public_key_permissions.read` or `app_user_permissions.read` ([Collections](/api/collections)).

## Signing a user up

```bash
curl -s -X POST http://127.0.0.1:8080/api/apps/APP_ID/auth/signup \
  -H "X-Mozia-App-Key: KEY" \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"name":"Ada Lovelace","email":"ada@example.com",
       "password":"Password123!","password_confirmation":"Password123!"}'
```

The field is **`name`** — not `username`. Sending `username` fails validation with a
`422`, and the message will not point at the field you expected. The confirmation is sent
as **`password_confirmation`**.

The response carries the user and a session token under `data`:

```json
{ "success": true, "data": { "user": { "id": 1 }, "session_token": "..." } }
```

## Logging in

```bash
curl -s -X POST http://127.0.0.1:8080/api/apps/APP_ID/auth/login \
  -H "X-Mozia-App-Key: KEY" \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"email":"ada@example.com","password":"Password123!"}'
```

## Sessions

Send the token on subsequent requests:

```
X-Mozia-App-Key: KEY
X-Mozia-Session-Token: SESSION_TOKEN
```

`GET /api/apps/{app}/auth/me` returns the current app user.
`POST /api/apps/{app}/auth/logout` ends the session.

A session token authenticates on its own: signup and login do not require an app key, and
revoking or rotating an app key does not sign anyone out. To end a user's access, revoke
their sessions, one at a time or with **Sign out everywhere**; the user can sign in again
with their password. See [Sessions and keys](/guide/security#sessions-and-keys).

## Common errors

| Status | `code` | Usually means |
| --- | --- | --- |
| `401` | `UNAUTHENTICATED` | Missing or invalid key, an expired session token, or `X-Mozia-App-Key` sent to a management route that reads `X-Mozia-Api-Key` |
| `422` | `VALIDATION_ERROR` | A field is missing or malformed — check `errors` for which |
| `404` | `NOT_FOUND` | Often **not** a missing row: the principal has no grant. See [ACL](/guide/concepts#acl-and-roles) |
| `429` | `RATE_LIMIT` | Too many requests |

A wrong password is a typed `422`, not a `500`. If you see a `500`, it is a defect worth
reporting rather than a credential problem.

Also available: `forgot-password`, `reset-password`, `verify-email`,
`resend-verification` and `social-login`, all under `/api/apps/{app}/auth/`. The SDKs do not
wrap the password-reset flow; call these endpoints over REST.

## From the JavaScript SDK

```ts
import { Mozia } from '@mozia/js';

const mozia = new Mozia({ serverURL: 'https://your-mozia-server.com', appKey: 'YOUR_CLIENT_KEY' });

await mozia.auth.signup(appId, {
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  password: 'correct-horse-battery',
  passwordConfirmation: 'correct-horse-battery',
});

const { data } = await mozia.auth.login(appId, { email: 'ada@example.com', password: 'correct-horse-battery' });
const client = mozia.withSession(data.session_token);

await client.auth.me(appId);
await client.records.create(appId, collectionId, { title: 'Hello' });
await client.auth.logout(appId);
```

`name`, `email`, `password` (at least 8 characters) and `passwordConfirmation` are all required;
the server rejects a mismatched confirmation with `422`.

What the server enforces for a session:

- A record created through a session is owned by that app user (`created_by`). With no explicit
  `acl`, it is readable and writable by its creator only.
- Another app user can write it only if the ACL lists them in `acl.write.app_users`.
- Only the creator can change a record's ACL; `acl.field_access.readonly_fields` entries are
  stripped from an app user's update.
- Expired or revoked sessions are rejected, and a session is valid only for the app that issued it.

To make a record readable by every signed-in app user the collection lets read, set the
ACL on create. `read.public: true` does not reach public keys or non-master server keys:
those read only records with no `read` grant
([What a key reads](/api/keys#what-a-key-reads)).

```ts
await client.records.create(appId, collectionId, { title: 'Announcement' }, {
  acl: { read: { public: true } },
});
```
