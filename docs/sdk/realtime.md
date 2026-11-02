# Realtime (LiveQuery)

Subscribe to record changes with LiveQuery. The subscribe API lives in the OSS core; WebSocket delivery requires a separately installed compatible broadcaster such as Laravel Reverb.

## Setup

Configure your client for the broadcaster you install:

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

- A compatible broadcaster must be installed and running separately
- Set the matching broadcast driver in `.env`
- `POST /api/broadcasting/auth` for private channel auth
