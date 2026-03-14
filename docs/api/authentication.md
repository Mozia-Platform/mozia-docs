# API: Authentication

All API requests require authentication.

## Headers

| Header | Description |
|--------|-------------|
| `X-Mozia-App-Key` | App key (REST API Key or Client Key) |
| `X-Mozia-Session-Token` | App user session (optional) |
| `Authorization: Bearer {token}` | Sanctum token (dashboard) |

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
