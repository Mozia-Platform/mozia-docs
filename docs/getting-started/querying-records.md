# Querying Records

Query records with Parse-style operators, sorting, and pagination.

## Basic query

```ts
const { data: records } = await mozia.records.query(appId, collectionId, {
  limit: 20,
});
```

## Filter with `where`

```ts
const { data: records } = await mozia.records.query(appId, collectionId, {
  where: {
    published: true,
    likes: { $gt: 10 },
  },
  limit: 20,
});
```

## Sort with `order`

```ts
// Newest first (prefix - for descending)
const { data } = await mozia.records.query(appId, collectionId, {
  order: '-created_at',
  limit: 10,
});

// Oldest first
const { data } = await mozia.records.query(appId, collectionId, {
  order: 'created_at',
  limit: 10,
});
```

## Pagination (cursor)

```ts
const { data, meta } = await mozia.records.query(appId, collectionId, {
  limit: 20,
  cursor: meta?.next_cursor,
  cursorDirection: 'after',
});
```

Cursor pagination is currently supported only when the primary sort field is `createdAt` or `created_at`.

## Get single record

```ts
const { data: record } = await mozia.records.get(appId, collectionId, recordId);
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

See [Queries](/sdk/queries) for more.
