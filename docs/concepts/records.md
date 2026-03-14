# Records

Records are documents in a collection. They have flexible JSON `data`.

## What is a record?

- A **document** with an `id` and `data` (JSON)
- Belongs to one collection
- Can have per-record ACL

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
  "created_at": "2024-03-14T12:00:00Z",
  "updated_at": "2024-03-14T12:00:00Z"
}
```

## CRUD

- **Create** — `records.create(appId, collectionId, data)`
- **Read** — `records.get()` or `records.query()`
- **Update** — `records.update()` (full) or `records.patch()` (partial)
- **Delete** — `records.delete()`

## Version history

Each update creates a version. Use **Time Travel** in DevTools to view and restore.
