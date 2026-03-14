# API: Push

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/apps/{app}/push/send` | Send notification |
| POST | `/api/apps/{app}/installations` | Register device |

## Send

```bash
curl -X POST "http://localhost:8000/api/apps/1/push/send" \
  -H "X-Mozia-App-Key: your-key" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "New message",
    "body": "You have a new message",
    "user_ids": [1, 2],
    "channels": ["news"]
  }'
```

## Register device

```bash
curl -X POST "http://localhost:8000/api/apps/1/installations" \
  -H "X-Mozia-App-Key: your-key" \
  -H "Content-Type: application/json" \
  -d '{
    "device_token": "fcm-token",
    "platform": "android"
  }'
```
