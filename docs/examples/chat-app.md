# Chat App with Mozia

::: info Before you run this
- `mozia` here is a **session client**: sign the user in and use
  `mozia.withSession(session_token)`. A public key alone cannot write (403).
- Open each collection to app users first (`mozia collections permissions … --app-user`),
  or every call returns 404.
- A record an app user creates is readable and writable **only by its creator** unless the
  create call sets an `acl`. For data others must see, pass
  `{ acl: { read: { public: true } } }` (or list readers in `acl.read.app_users`) as the
  fourth argument of `records.create` ([Concepts](/guide/concepts#record-and-field-acls)).
- `*Id` values are numeric collection ids; `livequery.subscribe` takes the collection
  name. Realtime is **Beta** and needs `reverbKey`, `reverbHost`, `reverbPort` and
  `reverbSecure` in the client config.
:::

Build a chat backend: rooms, messages, realtime.

## Collections

| Collection | Purpose |
|------------|---------|
| `rooms` | Chat rooms |
| `messages` | Messages in rooms |
| `members` | Room membership |

## Schema

**rooms**

```json
{
  "name": "General",
  "created_by": 1
}
```

**messages**

```json
{
  "room_id": 1,
  "user_id": 1,
  "text": "Hello!",
  "created_at": "2024-03-14T12:00:00Z"
}
```

## Create room

```ts
const { data: room } = await mozia.records.create(appId, roomsId, {
  name: 'General',
  created_by: userId,
});
```

## Send message

```ts
await mozia.records.create(appId, messagesId, {
  room_id: room.id,
  user_id: userId,
  text: 'Hello everyone!',
  created_at: new Date().toISOString(),
});
```

## Realtime messages

```ts
const unsubscribe = await mozia.livequery.subscribe(
  appId,
  'messages',
  { where: { room_id: room.id }, order: 'created_at' },
  {
    onEnter: (msg) => displayMessage(msg),
  }
);
```

## Query recent messages

```ts
const { data: messages } = await mozia.records.query(appId, messagesId, {
  where: { room_id: room.id },
  order: '-created_at',
  limit: 50,
});
```
