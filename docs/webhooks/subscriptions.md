# Managing subscriptions

:::warning Webhooks are BETA in Core 1.4.0
Webhooks ship in **Core 1.4.0** as **BETA**: Core sends no outbound webhooks until an operator creates a subscription, and delivery is **at-least-once** — a receiver may see a duplicate and ordering is not guaranteed; an HTTP 2xx means the endpoint accepted the request, not that it finished processing it. See the [Webhooks overview](/webhooks/).
:::

A subscription is the record of **where** Core sends events, **which** events it sends, and
**whether** it is currently active. Subscriptions are managed through the server API-key
surface (capabilities `webhooks.read` / `webhooks.manage`) or a dashboard session with the
`viewWebhooks` / `manageWebhooks` abilities. See the [REST API reference](/api/webhooks) for
every operation; this page explains the model.

## The subscription object

Every read returns the same safe shape. The signing secret is **never** part of it.

```json
{
  "id": 10,
  "name": "Orders sync",
  "url": "https://hooks.example.com/mozia",
  "events": ["record.created", "record.updated", "record.deleted"],
  "collection_id": null,
  "enabled": true,
  "secret_version": 1,
  "created_at": "2026-12-09T12:00:00.000000Z",
  "updated_at": "2026-12-09T12:00:00.000000Z"
}
```

| Field | Type | Notes |
| --- | --- | --- |
| `id` | int | Subscription identifier (scoped to the app) |
| `name` | string \| null | Optional label, ≤ 255 characters |
| `url` | string | HTTPS endpoint, ≤ 2048 characters; must be a public destination |
| `events` | string[] | One or more supported event types; at least one |
| `collection_id` | int \| null | If set, the subscription only receives events for that collection |
| `enabled` | bool | Whether Core currently delivers to it |
| `secret_version` | int | Increments each time the signing secret is rotated |
| `created_at` / `updated_at` | ISO 8601 \| null | Timestamps |

The signing secret is **not** here — it is revealed only once at create and at rotate
([Signatures](/webhooks/signatures)).

## Creating a subscription

Required: `url` (HTTPS, public) and `events` (at least one supported type). Optional: `name`
and `collection_id`. The create response is the **only** place, besides rotate, where the
signing secret appears. See [create](/api/webhooks#create-a-subscription).

## Updating a subscription

A `PATCH` applies a partial update — send only the fields you want to change: `name`, `url`,
`events`, `collection_id`, and `enabled`. Rules:

- Changing `url` keeps the **same** signing secret. Rotation is a separate operation.
- There is **no** `signing_secret` field on update — the secret is never set or changed here.
- The same validation applies to any field you send (HTTPS + public `url`, non-empty
  `events`, `collection_id` must belong to the app).

See [update](/api/webhooks#update-a-subscription).

## Enabling and disabling

A disabled subscription stays configured but receives no deliveries. You can toggle it two
ways, which are equivalent:

- Dedicated routes: `POST …/webhooks/{id}/enable` and `POST …/webhooks/{id}/disable`.
- A partial update: `PATCH …/webhooks/{id}` with `{ "enabled": true | false }`.

Disabling is the safe way to pause a noisy or broken endpoint without losing the subscription
or its secret.

## Collection scoping

By default a subscription receives record events for the **whole app**. Set `collection_id` to
restrict it to a single collection: only record events whose resource belongs to that
collection are delivered, and the envelope carries that `collection_id`.

- `collection_id` must reference a collection that belongs to the same app, or the call is
  rejected with `422`.
- Leave it `null` (or omit it) for app-wide delivery.
- See [collection scoping](/webhooks/events#collection-scoping) for how it appears in the
  event envelope.

## Deleting a subscription

`DELETE …/webhooks/{id}` removes the subscription (a soft delete) and returns:

```json
{ "success": true, "message": "Webhook subscription deleted." }
```

After deletion Core stops delivering to that endpoint. Deliveries already recorded remain
subject to [retention](/webhooks/operations#retention).

## Isolation between apps

A subscription (or a delivery) id that belongs to another app returns **`404`**, never a
`403` — Core does not reveal whether an id exists in an app you cannot see.

## Next

- [Events and the envelope](/webhooks/events)
- [REST API reference](/api/webhooks)
- [Signatures](/webhooks/signatures) — rotate the signing secret
- [Delivery and retries](/webhooks/delivery)
