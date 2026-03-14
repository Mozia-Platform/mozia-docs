# API: Functions

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/apps/{app}/functions` | List functions |
| POST | `/api/apps/{app}/functions` | Create function |
| POST | `/api/apps/{app}/functions/{name}` | Invoke function |
| GET | `/api/apps/{app}/hooks` | List hooks |
| POST | `/api/apps/{app}/hooks` | Create hook |

## Invoke

```bash
curl -X POST "http://localhost:8000/api/apps/1/functions/sendEmail" \
  -H "X-Mozia-App-Key: your-key" \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","subject":"Welcome"}'
```

## Realtime

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/apps/{app}/realtime/subscribe` | Create subscription |
| POST | `/api/apps/{app}/realtime/unsubscribe` | Remove subscription |

## Subscribe

```bash
curl -X POST "http://localhost:8000/api/apps/1/realtime/subscribe" \
  -H "X-Mozia-App-Key: your-key" \
  -H "Content-Type: application/json" \
  -d '{"collection":"posts","where":{"likes":{"$gt":100}}}'
```
