# Collections

Collections are schema-flexible containers for records. Like database tables, but with JSONB `data`.

## Creating collections

Create via dashboard or REST API:

```http
POST /api/apps/{app}/collections
Content-Type: application/json
X-Mozia-App-Key: your-key

{"name": "posts"}
```

## Structure

Each collection has:

- `id` — Numeric ID
- `name` — Unique per app (e.g. `posts`)
- `schema` — Optional field definitions (for validation/hints)

## Records

Records in a collection have:

- `id` — Auto-increment
- `collection_id` — Parent collection
- `data` — JSON object (flexible)
- `acl` — Access control
- `created_at`, `updated_at`

## Best practices

- Use plural names: `posts`, `users`, `comments`
- Keep `data` flat when possible for simpler queries
- Use collections for distinct entity types
