# Queries (iOS)

Query records with Parse-style operators, sorting, and cursor pagination.

## Basic query

```swift
let result = try await mozia.records.query(appId: 1.asAppId, collectionId: 1, params: QueryParams(
    limit: 20,
    skip: 0
))
let records = result.data
let meta = result.meta
```

## where

Filter conditions. Supports operators:

```swift
let result = try await mozia.records.query(appId: 1.asAppId, collectionId: 1, params: QueryParams(
    whereClause: [
        "published": true,
        "likes": ["$gt": 100],
        "status": ["$in": ["active", "pending"]]
    ],
    limit: 20
))
```

## Operators

| Operator | Example |
|----------|---------|
| `$eq` | `["status": ["$eq": "active"]]` |
| `$ne` | `["status": ["$ne": "deleted"]]` |
| `$gt` | `["likes": ["$gt": 100]]` |
| `$gte` | `["likes": ["$gte": 10]]` |
| `$lt` | `["price": ["$lt": 50]]` |
| `$lte` | `["age": ["$lte": 18]]` |
| `$in` | `["status": ["$in": ["a", "b"]]]` |
| `$nin` | `["role": ["$nin": ["banned"]]]` |
| `$regex` | `["name": ["$regex": "^John"]]` |
| `$exists` | `["email": ["$exists": true]]` |

## order

Sort by field. Prefix `-` for descending:

```swift
// Newest first
QueryParams(order: "-created_at")

// Oldest first
QueryParams(order: "created_at")

// Multiple (comma-separated)
QueryParams(order: "-likes,created_at")
```

## Cursor pagination

```swift
var cursor: String?

var result = try await mozia.records.query(appId: 1.asAppId, collectionId: 1, params: QueryParams(
    limit: 20,
    cursor: cursor,
    cursorDirection: "next"
))

cursor = result.meta?.nextCursor
```

## Get single record

```swift
let record = try await mozia.records.get(appId: 1.asAppId, collectionId: 1, recordId: 42)
```
