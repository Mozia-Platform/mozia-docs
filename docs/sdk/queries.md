# Queries

Query records with Parse-style operators, sorting, and cursor pagination.

## Basic query

```ts
const { data, meta } = await mozia.records.query(appId, collectionId, {
  limit: 20,
  skip: 0,
});
```

## where

Filter conditions. Supports operators:

```ts
const { data } = await mozia.records.query(appId, collectionId, {
  where: {
    published: true,
    likes: { $gt: 100 },
    status: { $in: ['active', 'pending'] },
  },
  limit: 20,
});
```

## Operators

| Operator | Example |
|----------|---------|
| `$eq` | `{ status: { $eq: 'active' } }` |
| `$ne` | `{ status: { $ne: 'deleted' } }` |
| `$gt` | `{ likes: { $gt: 100 } }` |
| `$gte` | `{ likes: { $gte: 10 } }` |
| `$lt` | `{ price: { $lt: 50 } }` |
| `$lte` | `{ age: { $lte: 18 } }` |
| `$in` | `{ status: { $in: ['a', 'b'] } }` |
| `$nin` | `{ role: { $nin: ['banned'] } }` |
| `$regex` | `{ name: { $regex: '^John' } }` |
| `$exists` | `{ email: { $exists: true } }` |

## order

Sort by field. Prefix `-` for descending:

```ts
// Newest first
order: '-created_at'

// Oldest first
order: 'created_at'

// Multiple (comma-separated)
order: '-likes,created_at'
```

## Cursor pagination

```ts
let cursor: string | undefined;

const { data, meta } = await mozia.records.query(appId, collectionId, {
  limit: 20,
  cursor,
  cursor_direction: 'next',
});

cursor = meta?.next_cursor ?? undefined;
```

## Get single record

```ts
const { data: record } = await mozia.records.get(appId, collectionId, recordId);
```
