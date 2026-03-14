# Create a Collection

Collections hold your records. They're like database tables but schema-flexible.

## Via dashboard

1. Open your app
2. Go to **Collections**
3. Click **Create Collection**
4. Enter a name (e.g. `posts`)

## Via API

```bash
curl -X POST "http://localhost:8000/api/apps/1/collections" \
  -H "X-Mozia-App-Key: your-app-key" \
  -H "Content-Type: application/json" \
  -d '{"name": "posts"}'
```

## Via SDK

```ts
// Collections are typically created via the dashboard or REST API.
// The SDK focuses on records. Use the REST API for collection management.
```

## Collection ID

After creation, each collection has a numeric `id`. Use this for record operations:

```ts
const collectionId = 1; // from dashboard or API response
```

## Next step

[Create your first record](/getting-started/create-record).
