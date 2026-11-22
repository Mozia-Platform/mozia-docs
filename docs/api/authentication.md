# API: Authentication

All API requests require authentication.

## Headers

The two key headers are **not interchangeable**. Which one a route reads depends on the
route group:

| Routes | Credential |
|--------|------------|
| `auth/*`, `collections` and `…/records`, `files`, `realtime/*`, `broadcasting/auth`, `search`, `analytics` | **`X-Mozia-App-Key`**, plus `X-Mozia-Session-Token` when acting as an app user |
| App management — `apps`, `keys`, `roles`, `sessions`, `installations`, `plugins` — and the excluded `push`, `functions`, `hooks`, `devtools` | **`X-Mozia-Api-Key`** with a secret key whose type allows the route, **or** a signed-in dashboard session. A request carrying only `X-Mozia-App-Key` gets `401 UNAUTHENTICATED`. |

| Header | Carries |
|--------|---------|
| `X-Mozia-App-Key` | App key. Public types (`javascript_key`, `client_key`, `dotnet_key`) for clients; secret types (`rest_api_key`, `master_key`, `webhook_key`, `file_key`) on servers only |
| `X-Mozia-Session-Token` | App-user session. Optional for reads, **required for writes** from a client. |
| `X-Mozia-Api-Key` | A secret app key on management routes |

Push and cloud functions are excluded from Core 1.0 and reachable only with a server key,
so the client SDKs do not offer them (they fail locally with `CLIENT_UNSUPPORTED`).

A public app key authorizes analytics writes, and reads plus realtime subscriptions **on the
collections that have been opened to public keys**. It does **not** authorize record writes or file
uploads: those need an app-user session token, and the server then applies the record's ACL.

Access to a collection is granted per collection and per audience — `app_user_permissions` for
signed-in users, `public_key_permissions` for public keys — and nothing is granted by default.
A caller that may not reach a collection gets 404, never 403, so a collection it cannot see is
never confirmed to exist.

Never embed a secret key in a client application — see [SDK Authentication](/sdk/authentication).

## App Auth (public)

Signup requires `name`, `email`, `password` (at least 8 characters) and
`password_confirmation`.

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/apps/{app}/auth/signup` | Register app user |
| POST | `/api/apps/{app}/auth/login` | Login |
| POST | `/api/apps/{app}/auth/forgot-password` | Request reset |
| POST | `/api/apps/{app}/auth/reset-password` | Reset password |

## App Auth (protected)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/apps/{app}/auth/me` | Current user |
| POST | `/api/apps/{app}/auth/logout` | Logout |

## Example: Login

```bash
curl -X POST "http://localhost:8000/api/apps/1/auth/login" \
  -H "X-Mozia-App-Key: your-key" \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"correct-horse-battery"}'
```

```json
{
  "data": {
    "session_token": "abc123...",
    "user": { "id": 1, "email": "user@example.com" }
  }
}
```
