# Realtime System

Mozia stores query-scoped, ACL-aware subscriptions and sends matching record changes over
a Pusher-protocol transport such as Laravel Reverb. The transport is optional; without
it, realtime is reported unavailable rather than failing silently.

::: warning Beta
Realtime is **Beta** in Core 1.0. Delivery is **best effort and at most once**: an event
can be lost (for example while the transport is down) and is never delivered twice.
Reload from the API when a client reconnects.
:::

## Flow

1. The client picks a connection id and registers the subscription:
   `POST /api/apps/{app}/realtime/subscribe` with `{collection, where?, order?}` (the
   collection **name**) and the headers `X-Mozia-App-Key`, `X-Mozia-Session-Token` (for
   an app user) and `X-Connection-Id`. Core answers `201` with `subscription_id` and a
   private channel `private-realtime.<token>`. Without a realtime transport configured on
   the server, Core answers **`503 REALTIME_UNAVAILABLE`** instead.
2. It connects to the Pusher-protocol transport (Laravel Reverb) at
   `ws(s)://<host>:<port>/app/<reverb key>?protocol=7` and receives a `socket_id`.
3. It authorises the channel: `POST /api/apps/{app}/broadcasting/auth` with `socket_id`
   and `channel_name` and the same headers, including the same `X-Connection-Id`, then
   sends `pusher:subscribe` with the returned `auth`.
4. Events arrive on the channel: `record.created`, `record.updated`, `record.deleted`
   and `record.removed`.
5. Every ~60 s it calls `POST /api/apps/{app}/realtime/heartbeat`; a subscription not
   renewed for 120 s expires. After a reconnect it subscribes again.
6. To stop: `POST /api/apps/{app}/realtime/unsubscribe` `{collection, subscription_id}`
   and `pusher:unsubscribe`.

## Events

| Event | When |
|-------|------|
| `record.created` | A new record matches the query |
| `record.updated` | An updated record still matches |
| `record.deleted` | A matching record was deleted |
| `record.removed` | A record no longer matches the query, or is no longer visible to you |

`record.removed` carries only the record id. Event data arrives as a JSON string, as the
Pusher protocol delivers it.

## Channel format

`private-realtime.<token>` — one channel per subscription, issued by Core. Another
caller asking to authorise it is refused with `403`.

## Debugging

Use **Realtime Tester** and **Subscription Visualizer** in DevTools (off by default).
See Core's [Realtime guide](https://github.com/Mozia-Platform/mozia-core/blob/main/docs-site/guide/realtime.md).
