# Events and ordering

:::warning Lifecycle Hooks are BETA in Core 1.5.0
Lifecycle Hooks ship in **Core 1.5.0** as **BETA**: the feature is inert until an operator
creates an **active** hook, a **before** hook that cannot be satisfied **fails the write closed**,
and **after** hooks are delivered **at-least-once** — deduplicate on `Mozia-Hook-Correlation-Id`.
See the [Lifecycle Hooks overview](/lifecycle-hooks/).
:::

This page describes exactly which events a write fires, and the deterministic order in which
matching hooks run.

## The event taxonomy

A hook subscribes to **one** event. There are eight, four `before` and four `after`:

| Phase | Events |
| --- | --- |
| `before` | `beforeCreate` · `beforeUpdate` · `beforeDelete` · `beforeSave` |
| `after` | `afterCreate` · `afterUpdate` · `afterDelete` · `afterSave` |

`save` means **create or update** — it does not fire on delete. The `phase` (`before` / `after`)
is derived from the event and stored on the hook for indexing; you do not set it separately.

## Which events a write fires

Each kind of write fires a fixed, deterministic set of events:

| Write | Before events, in order | After events, in order |
| --- | --- | --- |
| **create** | `beforeCreate`, then `beforeSave` | `afterCreate`, then `afterSave` |
| **update** | `beforeUpdate`, then `beforeSave` | `afterUpdate`, then `afterSave` |
| **delete** | `beforeDelete` | `afterDelete` |

A delete fires no `*Save` event, because `save` covers create and update only.

## Ordering within a write

Ordering is **deterministic**, so a write behaves the same way every time:

1. **Specific before generic.** Within a phase, the specific event runs before the generic one:
   `beforeCreate` before `beforeSave`; `afterUpdate` before `afterSave`.
2. **Priority, then id.** Within a single event, matching hooks run by `priority ASC, id ASC` —
   a lower `priority` runs first, and ties break by the lower hook `id`. This is stable across
   runs.

For example, a record **create** with two `beforeCreate` hooks (priorities `0` and `10`) and one
`beforeSave` hook runs them in this order:

```
beforeCreate (priority 0)  →  beforeCreate (priority 10)  →  beforeSave
```

Before hooks run **in sequence**: each must `allow` before the next runs, and the transformed
payload from one before hook is the input to the next ([semantics](/lifecycle-hooks/semantics)).

## Collection scope decides which hooks match

A hook's `collection_id` decides whether it matches a write:

- **Collection-scoped** (`collection_id` set): matches only writes to that collection.
- **App-wide** (`collection_id` is `null`): matches writes to **every** collection in the app.

Both an app-wide hook and a collection-scoped hook can match the same write; they are merged into
the one ordered chain described above. See
[Managing hooks → scoping](/lifecycle-hooks/hooks#collection-scoping).

## The before/after pair shares a correlation id

For one write, Core generates a single `correlation_id` (a UUID) and carries it through every
before and after hook that write fires. It is sent as the `Mozia-Hook-Correlation-Id` header and
appears in the body and in every execution record, so you can tie the before decision and the
after delivery of the same write together — and deduplicate after-hook retries on it
([contract](/lifecycle-hooks/contract#headers)).

## Chain length is bounded

The number of before hooks that may run for a single write is bounded by
[`before.max_hooks_per_write`](/lifecycle-hooks/operations#configuration) (default **10**). This
keeps a write's synchronous cost predictable. A write that would exceed the bound is handled
fail-closed ([semantics](/lifecycle-hooks/semantics)).

## Next

- [Before vs after semantics](/lifecycle-hooks/semantics) — how the two phases behave
- [The hook contract](/lifecycle-hooks/contract) — the signed request and the decision you return
- [Managing hooks](/lifecycle-hooks/hooks) — priority, scope, and activation
