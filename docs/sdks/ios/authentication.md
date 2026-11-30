# Authentication (iOS)

::: info Not yet installable
The iOS SDK **0.2.0** is not published: its repository is private and has no release tag, so
Swift Package Manager cannot resolve it yet. This page describes the 0.2.0 source; see
[iOS SDK](/sdks/ios) for its status.
:::

Mozia supports app users (end users) and API keys (server/client).

## API key (no user)

Use `appKey` on its own for anonymous **reads of collections you have opened to public keys**:

```swift
let mozia = Mozia(config: MoziaConfig(
    serverURL: "https://your-mozia-server.com",
    appKey: "your-app-key"
))
```

::: danger Never ship a secret key in a client
`appKey` in a mobile app must be a public key type — `javascript_key`, `client_key` or
`dotnet_key`. A secret key (`rest_api_key`, `master_key`, `webhook_key`, `file_key`) can be read
out of a shipped binary; `rest_api_key` and `master_key` can overwrite or delete every record
in the app.
:::

A public key alone cannot create, update or delete records, or upload files — the server returns
403. Sign the user in and use the session client below.

It also cannot *read* a collection that has not been opened to public keys: that returns 404, the
same answer the server gives for a collection that does not exist.

::: warning Nothing is readable by default
A public key reads a collection only where `public_key_permissions.read` is set on it, and a
signed-in app user only where `app_user_permissions.read` is set. There is no backfill: after
upgrading, every existing collection is closed to both until an administrator opens it. Grant it
with `mozia collections permissions --app <id> --collection <id> --public-read`, or a
`PUT /api/apps/{app}/collections/{id}` with a server-side key.
:::


## App users (signup / login)

```swift
// Signup
let signupData = try await mozia.auth.signup(appId: 1.asAppId, params: SignupParams(
    name: "Ada Lovelace",
    email: "user@example.com",
    password: "correct-horse-battery",
    passwordConfirmation: "correct-horse-battery"
))

// Login
let auth = try await mozia.auth.login(appId: 1.asAppId, params: LoginParams(
    email: "user@example.com",
    password: "correct-horse-battery"
))

let sessionToken = auth.data.sessionToken
```

::: tip Every field is required
`name`, `email`, `password` and `passwordConfirmation` are all required. The server validates the
password with `confirmed`, so a signup without a matching confirmation is rejected with 422 — the
SDK does not fill it in for you, and a mismatch is sent as given for the server to refuse.
Passwords must be at least 8 characters.
:::

## Create session client

```swift
let client = mozia.withSession(auth.data.sessionToken)

// All requests now use X-Mozia-Session-Token
// ACL checks apply per user
let me = try await client.auth.me(appId: 1.asAppId)
```

## Logout

```swift
try await client.auth.logout(appId: 1.asAppId)
```

## Headers

| Header | Description |
|--------|-------------|
| `X-Mozia-App-Key` | App key (required) |
| `X-Mozia-Session-Token` | App user session (optional) |

## Password reset

Use the REST API for forgot-password and reset-password flows. See [API Authentication](/api/authentication).
