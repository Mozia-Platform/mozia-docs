# Authentication

Mozia supports app users (end users) and API keys (server/client).

## API key (no user)

Use `appKey` for server-side or anonymous access:

```ts
const mozia = new Mozia({
  serverURL: 'https://your-mozia-server.com',
  appKey: 'your-app-key',
});
```

## App users (signup / login)

```ts
// Signup
const { data: signupData } = await mozia.auth.signup(appId, {
  email: 'user@example.com',
  password: 'secret',
  username: 'johndoe',
});

// Login
const { data } = await mozia.auth.login(appId, {
  email: 'user@example.com',
  password: 'secret',
});

const sessionToken = data.session_token;
```

## Create session client

```ts
const client = mozia.withSession(sessionToken);

// All requests now use X-Mozia-Session-Token
// ACL checks apply per user
const { data: me } = await client.auth.me(appId);
```

## Logout

```ts
await client.auth.logout(appId);
```

## Headers

| Header | Description |
|--------|-------------|
| `X-Mozia-App-Key` | App key (required) |
| `X-Mozia-Session-Token` | App user session (optional) |

## Password reset

Use the REST API for forgot-password and reset-password flows. See [API Authentication](/api/authentication).
