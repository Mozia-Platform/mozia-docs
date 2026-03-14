# Create a Record

Records are documents in a collection. They have flexible `data` (JSON).

## Via SDK

```ts
import { Mozia } from '@mozia/js';

const mozia = new Mozia({
  serverURL: 'http://localhost:8000',
  appKey: 'your-app-key',
});

const appId = 1;
const collectionId = 1;

const { data: record } = await mozia.records.create(appId, collectionId, {
  title: 'Hello World',
  body: 'My first post',
  likes: 0,
  published: true,
});

console.log(record.id); // e.g. 42
```

## Via REST API

```bash
curl -X POST "http://localhost:8000/api/apps/1/collections/1/records" \
  -H "X-Mozia-App-Key: your-app-key" \
  -H "Content-Type: application/json" \
  -d '{"data": {"title": "Hello", "likes": 0}}'
```

## Response

```json
{
  "data": {
    "id": 42,
    "collection_id": 1,
    "data": {
      "title": "Hello World",
      "body": "My first post",
      "likes": 0,
      "published": true
    },
    "created_at": "2024-03-14T12:00:00.000000Z",
    "updated_at": "2024-03-14T12:00:00.000000Z"
  }
}
```

## Next step

[Query records](/getting-started/querying-records).
