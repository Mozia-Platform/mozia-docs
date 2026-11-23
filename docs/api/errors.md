# API Errors

HTTP status codes and error handling. Core's
[Errors reference](https://github.com/Mozia-Platform/mozia-core/blob/main/docs-site/api/errors.md)
is canonical.

## Error response format

Every error carries `success: false`, a human-readable `message` and a machine-readable
`code`. `errors` is present on validation failures and names the offending fields:

```json
{
  "success": false,
  "message": "Validation failed.",
  "code": "VALIDATION_ERROR",
  "errors": {
    "email": ["The email field must be a valid email address."]
  }
}
```

A `429` from Core 1.0 carries **no** `Retry-After` header (its JSON renderer drops it), so
back off on your own schedule. A proxy in front of Core may add one.

## Status codes and `code` values

| HTTP | `code` | Meaning |
|------|--------|---------|
| 200 / 201 / 204 | — | Success, created, deleted |
| 401 | `UNAUTHENTICATED` | Missing or invalid key, or an expired session |
| 403 | `FORBIDDEN` | Authenticated, but not permitted (for example a write with a public key alone) |
| 404 | `NOT_FOUND` | Missing — **or** no grant on the collection (see below) |
| 413 | `PAYLOAD_TOO_LARGE` | Request body over 64 MiB (the supported file limit is 50 MiB) |
| 422 | `VALIDATION_ERROR` | Field missing or malformed; invalid `where` JSON or cursor; `$regex` limits; a file over 50 MiB; a `where`/`order`/cursor on a field that is not readable for you |
| 429 | `RATE_LIMIT` | Too many requests — back off and retry |
| 501 | `PUSH_UNAVAILABLE` | Push is not available in Core 1.0; nothing was queued |
| 503 | `CLOUD_CODE_DISABLED` | Cloud Code is not available in Core 1.0 |
| 503 | `REALTIME_UNAVAILABLE` | No realtime transport configured |
| 503 | `SERVICE_UNAVAILABLE` | A dependency is unavailable |
| 404 | `DEVTOOLS_DISABLED` | DevTools are off in this environment |

Validation failures are **422**, not 400.

## Why `404` and not `403`

A caller with no grant on a collection receives **404**. A 403 would confirm the
collection exists to someone not permitted to know. If a request you expect to work
returns 404, check the collection's grants before assuming the row is missing.

## Handling in the SDK

`@mozia/js` 0.3.0 throws `MoziaError` with `status`, `code`, `message`, optional `errors`
and `retryAfter`:

```ts
import { Mozia, MoziaError } from '@mozia/js';

try {
  await client.records.create(appId, collectionId, data);
} catch (e) {
  if (e instanceof MoziaError) {
    console.log(e.status);     // 422
    console.log(e.code);       // "VALIDATION_ERROR"
    console.log(e.message);    // "Validation failed."
    console.log(e.errors);     // { title: ["..."] }
    console.log(e.retryAfter); // seconds, only if a Retry-After header was present
  }
}
```

A method the client SDKs refuse locally — `push` and `functions` — throws the same error
type with code `CLIENT_UNSUPPORTED` and no HTTP status; no request is sent.

## Common causes

| Status | Cause |
|--------|-------|
| 401 | Wrong `X-Mozia-App-Key`, expired session, or an app key on a management route |
| 403 | A public key attempting a write, or the record's ACL denies the session |
| 404 | Wrong app/collection/record ID, or the collection has no grant for this caller |
| 422 | Invalid `where` JSON, missing required fields, or a `where`/`order`/`cursor` naming a field that is not readable for you |
| 429 | Too many requests — back off and retry |
