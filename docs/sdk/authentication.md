# Authentication

Mozia supports app users (end users) and API keys (server/client).

## Choosing a key type

| Key type | Ship in a client? | What it can do |
|---|---|---|
| `javascript_key`, `client_key`, `dotnet_key` | Yes | Read records **in collections explicitly opened to public keys**, write analytics, subscribe to realtime, start payments. **No writes, no uploads.** |
| `rest_api_key`, `master_key`, `webhook_key`, `file_key` | **No — server only** | Full record and file write access across the app |

::: danger Never ship a secret key in a client
A key compiled into a mobile app or served in a JavaScript bundle is public: it can be read from the
bundle, from a decompiled binary or from network traffic. Secret key types carry write access to
every record in the app, with no per-user ACL, so a leaked one is a full data breach.
Client applications use a public key plus an app-user session token.
:::

## API key (no user)

Use `appKey` on its own for anonymous **reads of collections you have opened to public keys**:

```ts
const mozia = new Mozia({
  serverURL: 'https://your-mozia-server.com',
  appKey: 'your-javascript-key',
});
```

A public key alone cannot create, update or delete records, or upload files — the server returns
403. Sign the user in first and use the session client below.

It also cannot *read* a collection that has not been opened to public keys: that returns 404, the
same answer the server gives for a collection that does not exist, so a server-only collection is
never confirmed to exist.

::: warning Nothing is readable by default
A public key reads a collection only where `public_key_permissions.read` is set on it, and a
signed-in app user only where `app_user_permissions.read` is set. There is no backfill: after
upgrading, every existing collection is closed to both until an administrator opens it. Grant it
with `mozia collections permissions --app <id> --collection <id> --public-read`, or a
`PUT /api/apps/{app}/collections/{id}` with a server-side key.
:::


## App users (signup / login)

```ts
// Signup
const { data: signupData } = await mozia.auth.signup(appId, {
  name: 'Ada Lovelace',
  email: 'user@example.com',
  password: 'correct-horse-battery',
  passwordConfirmation: 'correct-horse-battery',
});

// Login
const { data } = await mozia.auth.login(appId, {
  email: 'user@example.com',
  password: 'correct-horse-battery',
});

const sessionToken = data.session_token;
```

::: tip Every field is required
`name`, `email`, `password` and `passwordConfirmation` are all required. The server validates the
password with `confirmed`, so a signup without a matching confirmation is rejected with 422 — the
SDK does not fill it in for you, and a mismatch is sent as given for the server to refuse.
Passwords must be at least 8 characters.
:::

## Create session client

```ts
const client = mozia.withSession(sessionToken);

// All requests now send X-Mozia-Session-Token.
// Reads are ACL-filtered per user; writes are authorized by the session.
const { data: me } = await client.auth.me(appId);

await client.records.create(appId, collectionId, { title: 'Hello' });
```

### What the server enforces

- A record created through a session is owned by that app user (`created_by`).
- With no explicit ACL, a new record is readable and writable by its creator only.
- Another app user can write it only if the ACL lists them in `acl.write.app_users`.
  The bare `acl.write.users` key is ambiguous between app users and dashboard members
  and grants nobody.
- Only the creator can change a record's ACL.
- `acl.field_access.readonly_fields` entries are stripped from an app user's update.
  Entries under `app_users` apply to that app user; a legacy entry under `users` still
  applies, to both id spaces — a restriction fails closed by applying, not by lapsing.
- Expired or revoked sessions are rejected, and a session is valid only for the app that issued it.

To publish a record to every app user, set the ACL explicitly on create:

```ts
await client.records.create(appId, collectionId, { title: 'Announcement' }, {
  acl: { read: { public: true } },
});
```

## Logout

```ts
await client.auth.logout(appId);
```

## Headers

| Header | Description |
|--------|-------------|
| `X-Mozia-App-Key` | App key (required). Public key types in clients. |
| `X-Mozia-Session-Token` | App-user session. Optional for reads, **required for writes**. |

## Password reset

Use the REST API for forgot-password and reset-password flows. See [API Authentication](/api/authentication).
