# Realtime (LiveQuery) (Android)

::: warning Beta
Realtime is **Beta** in Core 1.0. Delivery is **best effort and at most once**: an event
can be lost (for example while the transport is down) and is never delivered twice.
Reload from the API when a client reconnects.
:::

::: info Implemented in the 0.2.0 candidate, not yet released
Earlier Android SDK versions only registered the subscription over REST and never
received events. The **0.2.0 candidate** adds a Pusher-protocol socket client that
connects to your Reverb server, registers the subscription with Core, authorises the
private channel and delivers `record.created`, `record.updated`, `record.deleted` and
`record.removed` to your callbacks. It is **not released yet**: the SDK has no
published artifact, and its live verification
against Core 1.0.0 is pending. The exact Kotlin API is documented in the SDK's README
with the release.
:::

## Configuration

Give the client your transport's settings explicitly — the Reverb app key, host, port
and TLS flag of your deployment. There are no safe defaults.

## Protocol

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

## Query matching

The backend filters events server-side. Only records that match your `where` and pass
ACL are sent to your client.

See [Realtime (JavaScript)](/sdk/realtime) for a complete client example, and Core's
[Realtime guide](https://github.com/Mozia-Platform/mozia-core/blob/main/docs-site/guide/realtime.md).
