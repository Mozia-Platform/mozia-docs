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
order: '-created_at'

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

## Fields you cannot query

A field that a record's `acl.field_access.hidden_fields` redacts from you is not just
removed from the response — it cannot be used in `where`, `order` or a cursor either.
Such a query is refused with **422**:

```
This query filters or orders on a field that is not readable for you.
```

The restriction is per collection: if the field is hidden from you on any record in it,
it is unqueryable across that collection. That is deliberate. Filtering or sorting by a
value is a way of reading it — the number of matches, their order and the cursor would
all answer questions about a field you may not see, even with the field stripped from
the body.

This affects app-user sessions and dashboard principals. A request authenticated with an
app key alone is unaffected, as are master and secret keys. The error is thrown, not
swallowed, so a paging loop stops on the first call rather than part way through.

## Get single record

```ts
const { data: record } = await mozia.records.get(appId, collectionId, recordId);
```
