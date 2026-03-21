# Queries

Query records with Parse-style operators, logical operators (`$or`, `$and`), nested fields, sorting, and cursor pagination.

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

## Logical operators ($or, $and)

```ts
// Match any condition
where: {
  $or: [
    { status: 'active' },
    { views: { $gt: 100 } },
  ],
}

// Match all conditions
where: {
  $and: [
    { category: 'tech' },
    { published: true },
  ],
}
```

## Nested fields

Use dot notation for nested JSON:

```ts
where: {
  'author.name': 'John',
  'address.city': { $eq: 'Cairo' },
}
```

## includeTotal

Skip the count query for faster responses (e.g. infinite scroll):

```ts
const { data, meta } = await mozia.records.query(appId, collectionId, {
  limit: 20,
  includeTotal: false,
});
// meta has limit, skip, but no total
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
order: '-createdAt'

// Oldest first
order: 'createdAt'

// Multiple (comma-separated)
order: '-likes,createdAt'
```

## Cursor pagination

```ts
let cursor: string | undefined;

const { data, meta } = await mozia.records.query(appId, collectionId, {
  limit: 20,
  cursor,
  cursorDirection: 'after',
});

cursor = meta?.next_cursor ?? undefined;
```

Cursor pagination is currently supported only when the primary sort field is `createdAt` or `created_at`.

## Get single record

```ts
const { data: record } = await mozia.records.get(appId, collectionId, recordId);
```
