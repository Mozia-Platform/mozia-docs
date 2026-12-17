# API — Lifecycle Hooks

:::warning Lifecycle Hooks are BETA in Core 1.5.0
Lifecycle Hooks ship in **Core 1.5.0** as **BETA**: the feature is inert until an operator
creates an **active** hook, a **before** hook that cannot be satisfied **fails the write closed**,
and **after** hooks are delivered **at-least-once** — deduplicate on `Mozia-Hook-Correlation-Id`.
See the [Lifecycle Hooks overview](/lifecycle-hooks/).
:::

Lifecycle-hook management is a **privileged server-key** surface — the same entry point as other
server-key management APIs. All routes are under `/api/apps/{app}/lifecycle-hooks`. These routes
are **additive**; existing routes are unchanged and backward compatible.

::: tip Not the Cloud Code routes
This is the **external HTTP** Lifecycle Hooks API. It is unrelated to the disabled Cloud Code
`functions` / `hooks` routes, which still answer `503 CLOUD_CODE_DISABLED`
([Not included](/guide/not-included#cloud-code-functions-and-hooks)).
:::

## Authorization and capabilities {#authorization}

Two principal types can reach these routes, and each is checked independently:

| Principal | How it is authorized |
| --- | --- |
| **Server API key** | Gated by the capability registry **before** the method runs: `lifecycle_hooks.read` for `GET`, `lifecycle_hooks.manage` for `POST` / `PATCH` / `DELETE`. |
| **Dashboard session** | Passes the key middleware on app membership, then is re-gated in the controller by the App policy (a view ability for reads, a manage ability for writes). |

A public app key or an app-user session holds neither capability and **never reaches these
routes**. The dashboard check reads the request's `principal` attribute (not an app context),
which closes the historical push authorization gap.

| Outcome | Status | Body |
| --- | --- | --- |
| Capability / ability denied | `403` | `{ "success": false, "message": ..., "code": "FORBIDDEN" }` |
| Id belongs to another app | `404` | Never leaks whether the id exists |
| Feature off and a manage call needs it | `503` | `{ "success": false, "code": "LIFECYCLE_HOOKS_UNAVAILABLE" }` |

## Response envelopes {#envelopes}

All responses use Core's shared envelopes:

| Kind | Shape |
| --- | --- |
| success | `{ "success": true, "data": <obj>, "meta"?: <obj> }` |
| resource | `{ "success": true, "data": <obj> }` |
| paginated | `{ "success": true, "data": [<obj>...], "meta": { "limit": int, "skip": int, "total": int } }` |
| deleted | `{ "success": true, "message": <str> }` |
| error | `{ "success": false, "message": <str>, "code": <str>, "errors"?: <obj> }` |

**Error `code` map:** `400 BAD_REQUEST` · `401 UNAUTHENTICATED` · `403 FORBIDDEN` ·
`404 NOT_FOUND` · `409 CONFLICT` · `422 VALIDATION_ERROR` · `500 SERVER_ERROR` ·
`503 SERVICE_UNAVAILABLE`. See [Errors](/api/errors).

**Lifecycle-specific codes** (returned on the write path, not on these management routes):
`LIFECYCLE_HOOK_REJECTED` (`422`), `LIFECYCLE_HOOK_UNAVAILABLE` (`422`), `LIFECYCLE_STALE_RECORD`
(`409`), and `LIFECYCLE_HOOKS_UNAVAILABLE` (`503`). See
[Before vs after semantics](/lifecycle-hooks/semantics).

**Pagination (list endpoints):** `limit` (default 25, clamped to 1–100) and `skip`
(default 0, minimum 0).

## Operations at a glance

| # | Method | Path (under `/api`) | Capability | Dashboard ability |
| --- | --- | --- | --- | --- |
| 1 | `GET` | `/apps/{app}/lifecycle-hooks` | `lifecycle_hooks.read` | view |
| 2 | `POST` | `/apps/{app}/lifecycle-hooks` | `lifecycle_hooks.manage` | manage |
| 3 | `GET` | `/apps/{app}/lifecycle-hooks/{hook}` | `lifecycle_hooks.read` | view |
| 4 | `PATCH` | `/apps/{app}/lifecycle-hooks/{hook}` | `lifecycle_hooks.manage` | manage |
| 5 | `POST` | `/apps/{app}/lifecycle-hooks/{hook}/activate` | `lifecycle_hooks.manage` | manage |
| 6 | `POST` | `/apps/{app}/lifecycle-hooks/{hook}/deactivate` | `lifecycle_hooks.manage` | manage |
| 7 | `POST` | `/apps/{app}/lifecycle-hooks/{hook}/rotate-secret` | `lifecycle_hooks.manage` | manage |
| 8 | `DELETE` | `/apps/{app}/lifecycle-hooks/{hook}` | `lifecycle_hooks.manage` | manage |
| 9 | `GET` | `/apps/{app}/lifecycle-hooks/{hook}/executions` | `lifecycle_hooks.read` | view |
| 10 | `POST` | `/apps/{app}/lifecycle-hooks/{hook}/test` | `lifecycle_hooks.manage` | manage |

Activate and deactivate (5, 6) are also expressible as `PATCH { "active": bool }` on route 4.

## The hook object

Returned by show, update, activate, deactivate, and each item in the list. The signing secret is
never present.

```json
{ "id": 10, "event": "beforeCreate", "phase": "before",
  "url": "https://hooks.example.com/mozia/validate",
  "collection_id": 7, "active": true, "priority": 0, "timeout_ms": null,
  "transform_allowed": true, "description": "Validate and normalise new orders",
  "created_at": "2026-12-17T12:00:00.000000Z", "updated_at": "2026-12-17T12:00:00.000000Z" }
```

## The execution object

Returned by the executions list and by test. It is the diagnostic record of one hook call.

```json
{ "id": 7781, "hook_id": 10, "event": "beforeCreate", "phase": "before",
  "url": "https://hooks.example.com/mozia/validate", "record_id": "4321",
  "outcome": "allowed", "status_code": 200, "duration_ms": 42, "attempt": 1,
  "error_reason": null, "correlation_id": "3f1c0b7e-0000-4a2b-9c1d-000000000000",
  "created_at": "2026-12-17T12:34:56.000000Z" }
```

`outcome` is one of `allowed`, `transformed`, `rejected`, `delivered`, `failed`, `timeout`,
`blocked`, `skipped`. `error_reason` is redacted and never contains secrets or tokens.

---

## 1. List hooks {#list-hooks}

```bash
curl -s "https://core.example.com/api/apps/1/lifecycle-hooks?limit=25&skip=0" \
  -H "X-Mozia-Api-Key: SERVER_KEY" -H 'Accept: application/json'
```

Returns a paginated list of hook objects (no secret):

```json
{ "success": true,
  "data": [ { "id": 10, "event": "beforeCreate", "phase": "before",
    "url": "https://hooks.example.com/mozia/validate", "collection_id": 7,
    "active": true, "priority": 0, "timeout_ms": null, "transform_allowed": true,
    "description": "Validate and normalise new orders",
    "created_at": "2026-12-17T12:00:00.000000Z", "updated_at": "2026-12-17T12:00:00.000000Z" } ],
  "meta": { "limit": 25, "skip": 0, "total": 1 } }
```

## 2. Create a hook {#create-a-hook}

```bash
curl -s -X POST https://core.example.com/api/apps/1/lifecycle-hooks \
  -H "X-Mozia-Api-Key: SERVER_KEY" \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"event":"beforeCreate",
       "url":"https://hooks.example.com/mozia/validate",
       "collection_id":7,
       "transform_allowed":true,
       "priority":0,
       "description":"Validate and normalise new orders"}'
```

| Field | Required | Rules |
| --- | --- | --- |
| `event` | **yes** | One of the eight [events](/lifecycle-hooks/events); immutable after create |
| `url` | **yes** | String ≤ 2048, valid URL, **must start with `https://`**, must pass the SSRF destination policy |
| `collection_id` | no | Integer; must belong to `{app}` if present. `null` / omitted = all collections |
| `transform_allowed` | no | Boolean, default `false`; before hooks only |
| `priority` | no | Integer, default `0`; lower runs first |
| `timeout_ms` | no | Integer; `null` uses the config default |
| `active` | no | Boolean, default `true` |
| `description` | no | String, nullable |

**`201`** — the signing secret is revealed **exactly once**:

```json
{ "success": true, "data": {
  "hook": { "id": 10, "event": "beforeCreate", "phase": "before",
    "url": "https://hooks.example.com/mozia/validate", "collection_id": 7,
    "active": true, "priority": 0, "timeout_ms": null, "transform_allowed": true,
    "description": "Validate and normalise new orders",
    "created_at": "2026-12-17T12:00:00.000000Z", "updated_at": "2026-12-17T12:00:00.000000Z" },
  "signing_secret": "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"
} }
```

> The `signing_secret` above is an obvious placeholder, not a real secret. Store the real value
> from your own response immediately — it is shown only here and at rotate.

| Error | When |
| --- | --- |
| `422` `VALIDATION_ERROR` | Missing/invalid `url`, non-HTTPS URL, unknown `event`, or `collection_id` not in the app |
| `422` | SSRF policy rejects the destination: `"The lifecycle-hook URL is not an allowed destination."` |
| `409` `CONFLICT` | A hook already exists for the same `(collection_id, event, url)` |

## 3. Show a hook {#show-a-hook}

```bash
curl -s https://core.example.com/api/apps/1/lifecycle-hooks/10 \
  -H "X-Mozia-Api-Key: SERVER_KEY" -H 'Accept: application/json'
```

Returns one hook object (no secret). A hook that belongs to another app returns `404`.

## 4. Update a hook {#update-a-hook}

A partial update — send only the fields to change. `event` and `phase` are **immutable**.

```bash
curl -s -X PATCH https://core.example.com/api/apps/1/lifecycle-hooks/10 \
  -H "X-Mozia-Api-Key: SERVER_KEY" \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"priority":10,"transform_allowed":false}'
```

| Field | Rules |
| --- | --- |
| `url` | HTTPS + public, ≤ 2048 — changing it keeps the same signing secret |
| `active` | Boolean |
| `priority` | Integer |
| `timeout_ms` | Integer or null |
| `transform_allowed` | Boolean |
| `description` | String, nullable |

There is **no** `signing_secret` field — the secret is never set or changed here (use
rotate-secret). Returns the updated hook object.

## 5. Activate a hook {#activate-a-hook}

```bash
curl -s -X POST https://core.example.com/api/apps/1/lifecycle-hooks/10/activate \
  -H "X-Mozia-Api-Key: SERVER_KEY" -H 'Accept: application/json'
```

No body. Returns the hook object with `active: true`. Equivalent to `PATCH { "active": true }`.

## 6. Deactivate a hook {#deactivate-a-hook}

```bash
curl -s -X POST https://core.example.com/api/apps/1/lifecycle-hooks/10/deactivate \
  -H "X-Mozia-Api-Key: SERVER_KEY" -H 'Accept: application/json'
```

No body. Returns the hook object with `active: false`. A deactivated hook runs nothing — Core
skips it as if it were not there.

## 7. Rotate the signing secret {#rotate-secret}

```bash
curl -s -X POST https://core.example.com/api/apps/1/lifecycle-hooks/10/rotate-secret \
  -H "X-Mozia-Api-Key: SERVER_KEY" -H 'Accept: application/json'
```

No body. **`200`** — the new secret is revealed **exactly once**:

```json
{ "success": true, "data": {
  "signing_secret": "fedcba9876543210fedcba9876543210fedcba9876543210fedcba9876543210"
} }
```

See [signing-secret rotation](/lifecycle-hooks/contract#rotation) for a safe rollover procedure.

## 8. Delete a hook {#delete-a-hook}

```bash
curl -s -X DELETE https://core.example.com/api/apps/1/lifecycle-hooks/10 \
  -H "X-Mozia-Api-Key: SERVER_KEY" -H 'Accept: application/json'
```

**`200`**:

```json
{ "success": true, "message": "Lifecycle hook deleted." }
```

Past executions are retained for diagnostics (the execution's `hook_id` is cleared) and pruned on
the [retention](/lifecycle-hooks/operations#retention) schedule.

## 9. List executions {#list-executions}

```bash
curl -s "https://core.example.com/api/apps/1/lifecycle-hooks/10/executions?limit=25&skip=0" \
  -H "X-Mozia-Api-Key: SERVER_KEY" -H 'Accept: application/json'
```

Returns a paginated list of execution objects for the hook — the history and diagnostics surface
for both before decisions and after-hook delivery attempts.

```json
{ "success": true,
  "data": [ { "id": 7781, "hook_id": 10, "event": "beforeCreate", "phase": "before",
    "url": "https://hooks.example.com/mozia/validate", "record_id": "4321",
    "outcome": "allowed", "status_code": 200, "duration_ms": 42, "attempt": 1,
    "error_reason": null, "correlation_id": "3f1c0b7e-0000-4a2b-9c1d-000000000000",
    "created_at": "2026-12-17T12:34:56.000000Z" } ],
  "meta": { "limit": 25, "skip": 0, "total": 1 } }
```

## 10. Test a hook {#test-a-hook}

```bash
curl -s -X POST https://core.example.com/api/apps/1/lifecycle-hooks/10/test \
  -H "X-Mozia-Api-Key: SERVER_KEY" -H 'Accept: application/json'
```

No body. Sends a synthetic, SSRF-checked, signed request to the hook and **records an execution**.
It does **not** write a record, so it is a safe end-to-end check of your receiver. Returns the
recorded execution:

```json
{ "success": true, "data": {
  "execution": { "id": 7790, "hook_id": 10, "event": "beforeCreate", "phase": "before",
    "url": "https://hooks.example.com/mozia/validate", "record_id": null,
    "outcome": "allowed", "status_code": 200, "duration_ms": 50, "attempt": 1,
    "error_reason": null, "correlation_id": "00000000-0000-4a2b-9c1d-000000000000",
    "created_at": "2026-12-17T13:00:00.000000Z" } } }
```

## Related

- [Lifecycle Hooks overview](/lifecycle-hooks/) · [Managing hooks](/lifecycle-hooks/hooks) ·
  [Events and ordering](/lifecycle-hooks/events)
- [The hook contract](/lifecycle-hooks/contract) · [Before vs after semantics](/lifecycle-hooks/semantics) ·
  [Security](/lifecycle-hooks/security)
- [Errors](/api/errors) · [Keys](/api/keys) · [Webhooks API](/api/webhooks)
