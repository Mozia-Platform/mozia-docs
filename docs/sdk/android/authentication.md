# Authentication (Android)

Mozia supports app users (end users) and API keys (server/client).

## API key (no user)

Use `appKey` for server-side or anonymous access:

```kotlin
val mozia = Mozia(MoziaConfig(
    serverURL = "https://your-mozia-server.com",
    appKey = "your-app-key"
))
```

## App users (signup / login)

```kotlin
// Signup (from a coroutine)
val signupData = mozia.auth.signup(1, SignupParams(
    email = "user@example.com",
    password = "secret",
    username = "johndoe"
))

// Login
val auth = mozia.auth.login(1, LoginParams(
    email = "user@example.com",
    password = "secret"
))

val sessionToken = auth.data.sessionToken
```

## Create session client

```kotlin
val client = mozia.withSession(auth.data.sessionToken)

// All requests now use X-Mozia-Session-Token
// ACL checks apply per user
val me = client.auth.me(1)
```

## Logout

```kotlin
client.auth.logout(1)
```

## Headers

| Header | Description |
|--------|-------------|
| `X-Mozia-App-Key` | App key (required) |
| `X-Mozia-Session-Token` | App user session (optional) |

## Password reset

Use the REST API for forgot-password and reset-password flows. See [API Authentication](/api/authentication).
