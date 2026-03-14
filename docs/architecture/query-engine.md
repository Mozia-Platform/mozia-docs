# Query Engine

Parse-style query engine with JSONB support.

## Parameters

| Param | Description |
|-------|-------------|
| where | JSON filter conditions |
| order | Sort (e.g. `-created_at`) |
| limit | Max records |
| skip | Offset |
| cursor | Cursor token |
| cursor_direction | `next` or `prev` |

## Operators

`$eq`, `$ne`, `$gt`, `$gte`, `$lt`, `$lte`, `$in`, `$nin`, `$regex`, `$exists`

## Execution

1. Parse `where` into conditions
2. Build Eloquent/query builder
3. Apply JSONB filters (PostgreSQL `->`, `->>`)
4. Apply order, limit, skip/cursor
5. Execute and return

## Indexing

JSONB fields can use GIN indexes. Add via migrations for frequently queried paths.
