# Collections

Collections are similar to database tables. Each collection contains records.

## What is a collection?

- A **named container** for records (e.g. `posts`, `users`, `comments`)
- Schema-flexible: records are JSON documents
- Each collection has a numeric `id` used in the API

## Structure

```
App
 └── Collection (posts)
       └── Record 1
       └── Record 2
       └── ...
```

## Creating collections

Via dashboard or API:

```http
POST /api/apps/{app}/collections
{"name": "posts"}
```

## Records

Records in a collection have:

- `id` — Auto-increment
- `data` — JSON object (title, body, likes, etc.)
- `acl` — Optional access control
- `created_at`, `updated_at`

## Best practices

- Use **plural** names: `posts`, `users`, `comments`
- One collection per **entity type**
- Keep `data` flat when possible for simpler queries
