# Authentication (iOS)

Mozia supports app users (end users) and API keys (server/client).

## API key (no user)

Use `appKey` for server-side or anonymous access:

```swift
let mozia = Mozia(config: MoziaConfig(
    serverURL: "https://your-mozia-server.com",
    appKey: "your-app-key"
))
```

## App users (signup / login)

```swift
// Signup
let signupData = try await mozia.auth.signup(appId: 1.asAppId, params: SignupParams(
    email: "user@example.com",
    password: "secret",
    username: "johndoe"
))

// Login
let auth = try await mozia.auth.login(appId: 1.asAppId, params: LoginParams(
    email: "user@example.com",
    password: "secret"
))

let sessionToken = auth.data.sessionToken
```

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
