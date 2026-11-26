# Queries (Android)

::: info Not yet installable
The Android SDK **0.2.0** is not published: nothing is on Maven Central, and the coordinates
`io.mozia:mozia-android` are provisional. This page describes the 0.2.0 source; see
[Android SDK](/sdks/android) for its status.
:::

Query records with Parse-style operators, sorting, and cursor pagination.

## Basic query

```kotlin
val result = mozia.records.query(1, 1, QueryParams(limit = 20, skip = 0))
val records = result.data
val meta = result.meta
```

## where

Filter conditions. Supports operators:

```kotlin
val result = mozia.records.query(1, 1, QueryParams(
    where = mapOf(
        "published" to true,
        "likes" to mapOf("\$gt" to 100),
        "status" to mapOf("\$in" to listOf("active", "pending"))
    ),
    limit = 20
))
```

## Operators

| Operator | Example |
|----------|---------|
| `$eq` | `mapOf("status" to mapOf("\$eq" to "active"))` |
| `$ne` | `mapOf("status" to mapOf("\$ne" to "deleted"))` |
| `$gt` | `mapOf("likes" to mapOf("\$gt" to 100))` |
| `$gte` | `mapOf("likes" to mapOf("\$gte" to 10))` |
| `$lt` | `mapOf("price" to mapOf("\$lt" to 50))` |
| `$lte` | `mapOf("age" to mapOf("\$lte" to 18))` |
| `$in` | `mapOf("status" to mapOf("\$in" to listOf("a", "b")))` |
| `$nin` | `mapOf("role" to mapOf("\$nin" to listOf("banned")))` |
| `$regex` | `mapOf("name" to mapOf("\$regex" to "^John"))` |
| `$exists` | `mapOf("email" to mapOf("\$exists" to true))` |

## order

Sort by field. Prefix `-` for descending:

```kotlin
// Newest first
QueryParams(order = "-created_at")

// Oldest first
QueryParams(order = "created_at")

// Multiple (comma-separated)
QueryParams(order = "-likes,created_at")
```

## Cursor pagination

```kotlin
var cursor: String? = null

var result = mozia.records.query(1, 1, QueryParams(
    limit = 20,
    cursor = cursor,
    cursorDirection = "after"
))

cursor = result.meta?.nextCursor
```

Cursor pagination is currently supported only when the primary sort field is `createdAt` or `created_at`.

## includeTotal

```kotlin
val result = mozia.records.query(1, 1, QueryParams(
    limit = 20,
    includeTotal = false
))
```

## Get single record

```kotlin
val record = mozia.records.get(1, 1, 42)
```
