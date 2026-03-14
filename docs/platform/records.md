# Records

Records are documents in a collection. They have flexible `data` and optional ACL.

## Structure

```json
{
  "id": 42,
  "collection_id": 1,
  "data": {
    "title": "Hello",
    "likes": 10,
    "published": true
  },
  "acl": {},
  "created_at": "2024-03-14T12:00:00.000000Z",
  "updated_at": "2024-03-14T12:00:00.000000Z"
}
```

## CRUD

- **Create** — `POST /collections/{id}/records`
- **Read** — `GET /collections/{id}/records` or `GET /records/{id}`
- **Update** — `PUT` (full) or `PATCH` (partial)
- **Delete** — `DELETE /records/{id}`

## Version history

Each update creates a new version. Use **Time Travel** in DevTools to view and restore.

## ACL

Per-record access control. See [Roles & ACL](/platform/roles-and-acl).
