# Managing hooks

:::warning Lifecycle Hooks are BETA in Core 1.5.0
Lifecycle Hooks ship in **Core 1.5.0** as **BETA**: the feature is inert until an operator
creates an **active** hook, a **before** hook that cannot be satisfied **fails the write closed**,
and **after** hooks are delivered **at-least-once** — deduplicate on `Mozia-Hook-Correlation-Id`.
See the [Lifecycle Hooks overview](/lifecycle-hooks/).
:::

A hook is the record of **which** event fires it, **where** Core sends the request, **whether**
it may transform the write, and **whether** it is currently active. Hooks are managed through the
server API-key surface (capabilities `lifecycle_hooks.read` / `lifecycle_hooks.manage`) or an
authorized dashboard session. See the [REST API reference](/api/lifecycle-hooks) for every
operation; this page explains the model.

## The hook object

Every read returns the same safe shape. The signing secret is **never** part of it.

```json
{
  "id": 10,
  "event": "beforeCreate",
  "phase": "before",
  "url": "https://hooks.example.com/mozia/validate",
  "collection_id": 7,
  "active": true,
  "priority": 0,
  "timeout_ms": null,
  "transform_allowed": true,
  "description": "Validate and normalise new orders",
  "created_at": "2026-12-17T12:00:00.000000Z",
  "updated_at": "2026-12-17T12:00:00.000000Z"
}
```

| Field | Type | Notes |
| --- | --- | --- |
| `id` | int | Hook identifier (scoped to the app) |
| `event` | string | One of the eight [events](/lifecycle-hooks/events); set at create, immutable |
| `phase` | string | `before` or `after`, derived from `event` |
| `url` | string | HTTPS endpoint, ≤ 2048 characters; must be a public destination |
| `collection_id` | int \| null | If set, the hook matches only that collection; `null` = all collections in the app |
| `active` | bool | Whether Core currently runs the hook |
| `priority` | int | Run order within an event (`ASC`); default `0` |
| `timeout_ms` | int \| null | Per-call timeout override; `null` uses the config default |
| `transform_allowed` | bool | Before only — may the hook replace the write payload? Default `false` |
| `description` | string \| null | Optional label |
| `created_at` / `updated_at` | ISO 8601 | Timestamps |

The signing secret is **not** here — it is revealed only once at create and at rotate
([contract](/lifecycle-hooks/contract#rotation)).

## Creating a hook

Required: `event` (one of the eight) and `url` (HTTPS, public). Optional: `collection_id`,
`priority`, `timeout_ms`, `transform_allowed`, `description`, and `active` (default `true`). The
create response is the **only** place, besides rotate, where the signing secret appears. See
[create](/api/lifecycle-hooks#create-a-hook).

A hook is **unique** on `(app, collection_id, event, url)` — you cannot register the same URL for
the same event and scope twice.

::: tip transform_allowed is a before-hook capability
`transform_allowed` only means anything for a before hook. An after hook cannot change a
committed write, so a returned `data` is never applied regardless of this flag.
:::

## Updating a hook

A `PATCH` applies a partial update — send only the fields you want to change: `url`, `active`,
`priority`, `timeout_ms`, `transform_allowed`, and `description`. Rules:

- **`event` and `phase` are immutable.** To change the event a hook fires on, delete it and
  create a new one.
- Changing `url` keeps the **same** signing secret. Rotation is a separate operation.
- There is **no** `signing_secret` field on update — the secret is never set or changed here.
- A new `url` must still be HTTPS and a public destination, or the call is rejected with `422`.

See [update](/api/lifecycle-hooks#update-a-hook).

## Activate and deactivate {#activate-and-deactivate}

A deactivated hook stays configured but does not run — Core skips it entirely, as if it were not
there. Toggle it two ways, which are equivalent:

- Dedicated routes: `POST …/lifecycle-hooks/{id}/activate` and `…/deactivate`.
- A partial update: `PATCH …/lifecycle-hooks/{id}` with `{ "active": true | false }`.

Deactivating is the safe way to stop a broken **before** hook from blocking writes without losing
the hook or its secret. Because before hooks fail closed, a down receiver blocks every matching
write until the hook is deactivated ([semantics](/lifecycle-hooks/semantics#before-hooks-fail-closed)).

## Collection scoping {#collection-scoping}

By default, scope a hook to a single collection with `collection_id`. Leave it `null` (or omit
it) to match **every** collection in the app:

- `collection_id` must reference a collection that belongs to the same app, or the call is
  rejected with `422`.
- An app-wide hook and a collection-scoped hook can both match the same write; they merge into
  one ordered chain ([events → ordering](/lifecycle-hooks/events#ordering-within-a-write)).

## Priority and ordering

Within a single event, hooks run by `priority ASC, id ASC` — set a lower `priority` to run
earlier. Ordering is deterministic and stable across runs. See
[Events and ordering](/lifecycle-hooks/events#ordering-within-a-write).

## Deleting a hook

`DELETE …/lifecycle-hooks/{id}` removes the hook. Its past executions are retained for
diagnostics (the execution's `hook_id` is cleared, the history survives) and pruned on the
[retention](/lifecycle-hooks/operations#retention) schedule. After deletion Core stops running
the hook.

## Isolation between apps

A hook (or execution) id that belongs to another app returns **`404`**, never a `403` — Core does
not reveal whether an id exists in an app you cannot see.

## Next

- [Events and ordering](/lifecycle-hooks/events)
- [Before vs after semantics](/lifecycle-hooks/semantics)
- [The hook contract](/lifecycle-hooks/contract) — rotate the signing secret
- [REST API reference](/api/lifecycle-hooks)
