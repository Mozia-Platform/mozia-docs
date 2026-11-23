# Query Engine

Parse-style query engine with JSONB support. Supports logical operators (`$or`, `$and`), nested JSON fields (dot notation), and `include_total` optimization.

## Parameters

| Param | Description |
|-------|-------------|
| where | JSON filter conditions |
| order | Sort (e.g. `-created_at`, `title`) |
| limit | Max records (default 20) |
| skip | Offset |
| cursor | Cursor token |
| cursor_direction | `after` or `before` |
| include_total | When `false`, skips count query for faster responses |

## Operators

`$eq`, `$ne`, `$gt`, `$gte`, `$lt`, `$lte`, `$in`, `$nin`, `$regex`, `$exists`

## Logical Operators

- **$or** — Match any condition: `{"$or": [{"status": "active"}, {"views": {"$gt": 100}}]}`
- **$and** — Match all conditions: `{"$and": [{"category": "tech"}, {"published": true}]}`

## Nested Fields

Dot notation for nested JSON: `author.name`, `address.city`, `author.profile.avatar`

## Execution

1. Parse `where` into conditions (including `$or`/`$and` groups)
2. Build Eloquent/query builder with JSONB paths (`data->'author'->>'name'`)
3. Apply order, limit, skip/cursor
4. Execute; optionally skip count when `include_total=false`

## Indexing

JSONB fields can use GIN indexes. For nested paths, add expression indexes:

```sql
CREATE INDEX idx_records_author_name ON records ((data->'author'->>'name'));
```
