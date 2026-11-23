# API: Records

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/apps/{app}/collections/{collection}/records` | List (with query) |
| POST | `/api/apps/{app}/collections/{collection}/records` | Create |
| GET | `/api/apps/{app}/collections/{collection}/records/{record}` | Get one |
| PUT | `/api/apps/{app}/collections/{collection}/records/{record}` | Full update |
| PATCH | `/api/apps/{app}/collections/{collection}/records/{record}` | Partial update |
| DELETE | `/api/apps/{app}/collections/{collection}/records/{record}` | Delete |

## Query params

| Param | Example |
|-------|---------|
| where | `{"likes":{"$gt":100}}` |
| order | `-created_at` |
| limit | `20` |
| skip | `0` |
| cursor | `eyJpZCI6MTIzfQ==` |
| cursor_direction | `after` or `before` |
| include_total | `false` — skip count query for faster responses |

**where** supports `$or`, `$and`, and nested fields: `{"author.name":"John"}`, `{"$or":[{"status":"active"},{"views":{"$gt":100}}]}`

## Create

```bash
curl -X POST "http://localhost:8000/api/apps/1/collections/1/records" \
  -H "X-Mozia-App-Key: your-key" \
  -H "Content-Type: application/json" \
  -d '{"data":{"title":"Hello","likes":0}}'
```

## Query

```bash
curl "http://localhost:8000/api/apps/1/collections/1/records?where=%7B%22likes%22%3A%7B%22%24gt%22%3A10%7D%7D&limit=20" \
  -H "X-Mozia-App-Key: your-key"
```

## PATCH (partial update)

```bash
curl -X PATCH "http://localhost:8000/api/apps/1/collections/1/records/42" \
  -H "X-Mozia-App-Key: your-key" \
  -H "Content-Type: application/json" \
  -d '{"data":{"likes":15}}'
```
