# API: Collections

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/apps/{app}/collections` | List collections |
| POST | `/api/apps/{app}/collections` | Create collection |
| GET | `/api/apps/{app}/collections/{collection}` | Get collection |
| PUT | `/api/apps/{app}/collections/{collection}` | Update collection |
| DELETE | `/api/apps/{app}/collections/{collection}` | Delete collection |

## Create

```bash
curl -X POST "http://localhost:8000/api/apps/1/collections" \
  -H "X-Mozia-App-Key: your-key" \
  -H "Content-Type: application/json" \
  -d '{"name":"posts"}'
```

## List

```bash
curl "http://localhost:8000/api/apps/1/collections" \
  -H "X-Mozia-App-Key: your-key"
```
