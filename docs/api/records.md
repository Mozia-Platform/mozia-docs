# API — Records

| Method | Path |
| --- | --- |
| `GET` | `/api/apps/{app}/collections/{collection}/records` |
| `POST` | `/api/apps/{app}/collections/{collection}/records` |
| `GET` | `/api/apps/{app}/collections/{collection}/records/{record}` |
| `PUT` | `/api/apps/{app}/collections/{collection}/records/{record}` |
| `PATCH` | `/api/apps/{app}/collections/{collection}/records/{record}` |
| `DELETE` | `/api/apps/{app}/collections/{collection}/records/{record}` |

Client writes require an **app-user session token** in a collection that grants the
operation to app users; a public key alone is never authorised. A secret key
(`rest_api_key`, `master_key`) writes server-side without a session.

## Create

```bash
curl -s -X POST http://127.0.0.1:8080/api/apps/1/collections/1/records \
  -H "X-Mozia-App-Key: KEY" -H "X-Mozia-Session-Token: TOKEN" \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"data":{"title":"Hello","count":7,"flag":true}}'
```

```json
{
  "success": true,
  "data": {
    "id": 1, "collection_id": 1,
    "data": { "title": "Hello", "count": 7, "flag": true },
    "created_at": "2026-01-01T00:00:00.000000Z",
    "updated_at": "2026-01-01T00:00:00.000000Z"
  }
}
```

## Update

```bash
curl -s -X PATCH http://127.0.0.1:8080/api/apps/1/collections/1/records/1 \
  -H "X-Mozia-App-Key: KEY" -H "X-Mozia-Session-Token: TOKEN" \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"data":{"count":8}}'
```

`PUT` and `PATCH` are the same operation. The fields under `data` are **merged** into the
record: fields you leave out keep their values, and `PUT` does not replace the record.
Only the fields sent are validated against the schema. Send a field as `null` to clear it.
The response is the updated record, or a receipt (below).

## Write responses

Since Core 1.1.2 a create or update returns the record only to a caller that may `GET` it afterwards, with
the same field redaction. Any other caller (an app user with a write-only ACL grant or in a
write-only collection, a key scoped without `records.read`, a non-master key writing a
record with a `read` grant) gets a **receipt** with the usual status (`201` or `200`):

```json
{"success": true, "data": {"id": 42, "app_id": 1, "collection_id": 7, "readable": false,
  "created_at": "2026-01-01T00:00:00.000000Z", "updated_at": "2026-01-01T00:00:00.000000Z"}}
```

The receipt has exactly these six keys; it has no `data`, `acl`, `included`, `created_by` or
`is_owner`. A readable record never carries `readable`. Check `readable === false` before
reading fields from a write result; to get the record, keep what you sent or `GET` it with
a principal that may read it. Up to 1.1.1 every write returned the full record.

## Response shapes

A record's `data` is a JSON object, but Core can return it as a JSON **list**: `[]` when
every field is hidden from the caller, and the list of values for an object whose keys are
exactly `"0"`, `"1"`, … `"n-1"`, at any depth (`{}` is stored as `[]`). Treat a list `data`
as an object keyed `"0"` … `"n-1"` (`[]` as `{}`); the same applies to `acl`, `included`
and each included entry's `data`, but not to lists inside `data`. Use keys that are not
that sequence (for example `"k0"`). Other numeric keys are kept over REST since Core 1.1.2,
as realtime keeps them; up to 1.1.1 any all-numeric object arrived as a renumbered list.

`?include=<field>` adds `included`, keyed by relation field. A related record carries `id`,
`app_id`, `collection_id`, `data`, `created_at` and `updated_at`.

An included app user has no `collection_id`. Since Core 1.1.2, for app-user sessions and public keys, every
included app user other than the caller's own entry is
`{"id": 5, "app_id": 1, "data": {}, "created_at": null, "updated_at": null}`, whether that
id exists or not. Secret and master keys and Dashboard members keep the full entry. Type
the timestamps of included app users as nullable.

## Query

`where` is a **JSON object** passed as a query parameter, JSON- and URL-encoded:

```bash
curl -s -G http://127.0.0.1:8080/api/apps/1/collections/1/records \
  -H "X-Mozia-App-Key: KEY" -H 'Accept: application/json' \
  --data-urlencode 'where={"flag":true}' \
  --data-urlencode 'limit=20' --data-urlencode 'skip=0'
```

| Parameter | Meaning |
| --- | --- |
| `where` | JSON filter object |
| `order` | Comma-separated fields, `-` prefix for descending. Default: newest first |
| `limit` | 1–1000, default 20 |
| `skip` | Offset |
| `cursor`, `cursorDirection` | Cursor traversal (`after` or `before`) |
| `includeTotal` | Set `false` to omit the count |

`meta` carries `total`, `limit` and `skip`, and on a cursor-capable first page
`next_cursor` and `prev_cursor`. Type and null semantics, cursor errors and `$regex`
limits are described in [Data](/guide/data).

## Delete

```bash
curl -s -X DELETE http://127.0.0.1:8080/api/apps/1/collections/1/records/1 \
  -H "X-Mozia-App-Key: KEY" -H "X-Mozia-Session-Token: TOKEN" \
  -H 'Accept: application/json'
```

Returns `200` with `success: true`. Fetching the record afterwards returns `404`.

Since Core 1.1.2, a record that a live record still references through a relation field with a stored
`on_delete` rule (any value) is not deleted: the answer is `409` with
`"code": "RELATION_DELETE_RESTRICTED"` and a message that names no collection, field or
record. Remove the references or the rule first. Rules are enforced only as restrict;
nothing is cascaded or cleared, and new or changed rules are refused with `422`.
