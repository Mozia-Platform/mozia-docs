# Chat App with Mozia

::: info Before you run this
- `mozia` here is a **session client**: sign the user in and use
  `mozia.withSession(session_token)`. A public key alone cannot write (403).
- Open each collection to app users first (`mozia collections permissions … --app-user`),
  or every call returns 404.
- A record an app user creates is readable and writable **only by its creator** unless the
  create call sets an `acl`; the calls below send none, so as written nobody else sees
  these records, in queries or in realtime. For data others must see, pass
  `{ acl: { read: { public: true } } }` (every signed-in app user the collection lets read,
  which with open signup means anyone who signs up; not public keys) or list readers in
  `acl.read.app_users`, as the fourth argument of `records.create`
  ([Concepts](/guide/concepts#record-and-field-acls)).
- `*Id` values are numeric collection ids; `livequery.subscribe` takes the collection
  name. Realtime is **Beta** and needs `reverbKey`, `reverbHost`, `reverbPort` and
  `reverbSecure` in the client config.
:::

::: warning Not enforced by Core
This example is a sketch, not a secure design. Fields such as `user_id`, `author_id` and
`created_at` inside `data` are **whatever the client sends**: any app user can claim to be
someone else. Core sets only `created_by`, `created_at` and `updated_at` itself, and does
not show `created_by` to other readers. Do not name a `data` field `created_by`. Core has no
atomic increments or transactions, so concurrent updates to one record can lose writes.
Where authorship, totals or counts must be trusted, write those records from your own
backend ([Trusted backend pattern](/guide/security#trusted-backend-pattern)).
:::

Build a chat backend: rooms, messages, realtime.

## Collections

| Collection | Purpose |
|------------|---------|
| `rooms` | Chat rooms |
| `messages` | Messages in rooms |
| `members` | Room membership, as your own data: Core has no groups, and this collection grants nothing by itself. Who may read a message is decided only by each message's `acl.read.app_users`. |

## Schema

**rooms**

```json
{
  "name": "General"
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
// Core records the creator itself (`created_by`); do not put it in `data`.
const { data: room } = await mozia.records.create(appId, roomsId, {
  name: 'General',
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
