# API Errors

HTTP status codes and error handling.

## Status codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 204 | No content (deleted) |
| 400 | Bad request — Invalid input, validation failed |
| 401 | Unauthorized — Missing or invalid API key / session |
| 403 | Forbidden — Permission denied, ACL blocked |
| 404 | Not found — Resource doesn't exist |
| 422 | Unprocessable entity — Validation errors |
| 429 | Too many requests — Rate limit exceeded |
| 500 | Internal server error |

## Error response format

```json
{
  "success": false,
  "message": "Invalid or expired API key.",
  "errors": {
    "field": ["Validation message"]
  }
}
```

## Handling in SDK

The SDK throws `MoziaError` with `status`, `message`, and optional `errors`:

```ts
import { Mozia, MoziaError } from '@mozia/js';

try {
  await mozia.records.create(appId, collectionId, data);
} catch (e) {
  if (e instanceof MoziaError) {
    console.log(e.status);   // 401
    console.log(e.message);  // "Invalid or expired API key."
    console.log(e.errors);   // { field: ["..."] }
  }
}
```

## Common causes

| 401 | Wrong `X-Mozia-App-Key`, expired session |
| 403 | App key lacks scope, ACL denies access |
| 404 | Wrong app/collection/record ID |
| 422 | Invalid `where` JSON, missing required fields, or a `where`/`order`/`cursor` naming a field that is not readable for you |
| 429 | Too many requests — back off and retry |
