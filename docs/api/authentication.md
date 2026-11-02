# API: Authentication

All API requests require authentication.

## Headers

| Header | Description |
|--------|-------------|
| `X-Mozia-App-Key` | App key. Public types (`javascript_key`, `client_key`, `dotnet_key`) for clients; secret types (`rest_api_key`, `master_key`) server-side only. |
| `X-Mozia-Session-Token` | App-user session. Optional for reads, **required for writes** from a client. |
| `Authorization: Bearer {token}` | Sanctum token (dashboard) |

A public app key authorizes analytics writes, and reads plus realtime subscriptions **on the
collections that have been opened to public keys**. It does **not** authorize record writes or file
uploads: those need an app-user session token, and the server then applies the record's ACL.

Access to a collection is granted per collection and per audience — `app_user_permissions` for
signed-in users, `public_key_permissions` for public keys — and nothing is granted by default.
A caller that may not reach a collection gets 404, never 403, so a collection it cannot see is
never confirmed to exist.

Never embed a secret key in a client application — see [SDK Authentication](/sdk/authentication).

## App Auth (public)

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
  -d '{"email":"user@example.com","password":"secret"}'
```

```json
{
  "data": {
    "session_token": "abc123...",
    "user": { "id": 1, "email": "user@example.com" }
  }
}
```
