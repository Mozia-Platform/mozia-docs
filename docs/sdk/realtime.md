# Realtime (LiveQuery)

Subscribe to record changes with LiveQuery. Uses WebSockets (Pusher/Reverb).

## Setup

Configure Reverb for WebSocket connection:

```ts
const mozia = new Mozia({
  serverURL: 'https://api.mozia.io',
  appKey: 'your-app-key',
  reverbKey: 'your-reverb-key',
  reverbHost: 'reverb.mozia.io',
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
  }
);
```

## Events

| Callback | Event | When |
|----------|-------|------|
| `onEnter` | record.created | New record matches query |
| `onUpdate` | record.updated | Existing record updated and still matches |
| `onLeave` | record.deleted | Record deleted |

## Unsubscribe

```ts
await unsubscribe();
```

## Query matching

The backend filters events server-side. Only records that match your `where` and pass ACL are sent to your client.

## Backend requirements

- Reverb (or Pusher) must be running
- `BROADCAST_CONNECTION=reverb` in `.env`
- `POST /api/broadcasting/auth` for private channel auth
