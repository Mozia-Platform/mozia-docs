# Realtime (LiveQuery)

::: warning Beta
Realtime is **Beta** in Core 1.0. Delivery is **best effort and at most once**: an event
can be lost (for example while the transport is down) and is never delivered twice.
Reload from the API when a client reconnects.
:::

Subscribe to record changes with LiveQuery. The subscribe API lives in the OSS core; WebSocket delivery requires a separately installed compatible broadcaster such as Laravel Reverb.

## Setup

Pass your transport's settings explicitly — the Reverb app key, host, port and TLS
flag. There is no safe default:

```ts
const mozia = new Mozia({
  serverURL: 'https://your-mozia-server.com',
  appKey: 'your-app-key',
  reverbKey: 'your-reverb-key',
  reverbHost: 'reverb.your-server.com',
  reverbPort: 443,
  reverbSecure: true,
});
```

## Subscribe

```ts
const unsubscribe = await mozia.livequery.subscribe(
  appId,
  'posts', // collection name
  {
    where: { status: 'published' },
    order: '-created_at',
  },
  {
    onEnter: (record) => console.log('created', record),
    onUpdate: (record) => console.log('updated', record),
    onLeave: (record) => console.log('deleted', record),
    onError: (error) => console.error('subscription failed', error),
  }
);
```

Always pass `onError`. A subscription can be refused when you open it, and it can be lost later —
without a handler, both look exactly like a collection where nothing is happening.

::: warning Subscribing needs read access to the collection
`subscribe` returns **404** unless the collection grants read to your caller:
`public_key_permissions.read` for an app key, `app_user_permissions.read` for a signed-in user.
The 404 is the same answer the server gives for a collection that does not exist, so it does not
confirm a collection you are not allowed to see. Nothing is granted by default — see
[Collection permissions](/cli/commands#collections-permissions).
:::

## Events

| Callback | Event | When |
|----------|-------|------|
| `onEnter` | record.created | New record matches query |
| `onUpdate` | record.updated | Existing record updated and still matches |
| `onLeave` | record.deleted | Record deleted |
| `onLeave` | record.removed | Record no longer matches the query, or is no longer visible to you |
| `onError` | — | Subscription refused, or lost after it was established |

## When a subscription stops

Revoking a collection's permissions **stops delivery immediately, but does not disconnect the
client**. The connection stays up and its heartbeat keeps reporting healthy; events simply stop
arriving. There is no event for this, by design — the server does not tell a client what it may no
longer see. If you need connected clients to notice, revoke their sessions or rotate the key.

## Unsubscribe

```ts
await unsubscribe();
```

## Query matching

The backend filters events server-side. Only records that match your `where` and pass ACL are sent to your client.

## Backend requirements

- A Pusher-protocol transport (Laravel Reverb) running, with `BROADCAST_CONNECTION=reverb`
  and the `REVERB_*` settings
- A queue worker on the `realtime` queue
- Without a transport, `subscribe` rejects with `503 REALTIME_UNAVAILABLE`. In
  `@mozia/js` 0.3.0 a missing `reverb*` option rejects locally with
  `REALTIME_NOT_CONFIGURED` before any request

## Protocol

The SDK does this for you:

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

