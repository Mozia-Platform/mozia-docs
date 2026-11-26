# Blog API with Mozia

Build a blog backend: posts, comments, users. Realtime comments, query posts, publish.

::: info Before you run this
- Open each collection to app users first (`mozia collections permissions … --app-user`),
  or every call returns 404.
- A record an app user creates is readable and writable **only by its creator** unless the
  create call sets an `acl`. For data others must see, pass
  `{ acl: { read: { public: true } } }` (or list readers in `acl.read.app_users`) as the
  fourth argument of `records.create` ([Concepts](/guide/concepts#record-and-field-acls)).
- `*Id` values are numeric collection ids; `livequery.subscribe` takes the collection
  name. Realtime is **Beta**.
:::

## Collections

| Collection | Purpose |
|------------|---------|
| `posts` | Blog posts |
| `comments` | Comments on posts |
| `users` | App users (or use built-in auth) |

## Schema (data shape)

**posts**

```json
{
  "title": "My first post",
  "body": "Content here...",
  "author_id": 1,
  "published": true,
  "published_at": "2024-03-14T12:00:00Z"
}
```

**comments**

```json
{
  "post_id": 42,
  "user_id": 1,
  "body": "Great post!"
}
```

## Setup

```ts
import { Mozia } from '@mozia/js';

const mozia = new Mozia({
  serverURL: 'https://your-mozia-server.com',
  appKey: 'your-javascript-key', // a public key
  // Realtime (Beta) only — your Reverb settings, no defaults:
  reverbKey: 'your-reverb-app-key',
  reverbHost: 'your-mozia-server.com',
  reverbPort: 443,
  reverbSecure: true,
});

const appId = 1;
const postsId = 1;
const commentsId = 2;
```

## Sign the author in

Record writes need an app-user session; the app key alone cannot write.

```ts
const { data: auth } = await mozia.auth.login(appId, {
  email: 'author@example.com',
  password: 'correct-horse-battery',
});
const client = mozia.withSession(auth.session_token);
```

Both collections below need `app_user_permissions` granted before any of this works — see
[Collection permissions](/sdks/cli-reference#collections-permissions).

## Create post

```ts
const { data: post } = await client.records.create(appId, postsId, {
  title: 'Hello World',
  body: 'My first blog post.',
  author_id: 1,
  published: true,
  published_at: new Date().toISOString(),
}, { acl: { read: { public: true } } });
```

## Query published posts

```ts
const { data: posts } = await client.records.query(appId, postsId, {
  where: { published: true },
  order: '-published_at',
  limit: 20,
});
```

## Add comment

```ts
await client.records.create(appId, commentsId, {
  post_id: post.id,
  user_id: 1,
  body: 'Nice post!',
});
```

## Realtime comments

```ts
const unsubscribe = await client.livequery.subscribe(
  appId,
  'comments',
  { where: { post_id: post.id } },
  {
    onEnter: (r) => console.log('New comment', r),
    onError: (e) => console.error('subscription failed', e),
  }
);
```

## Publish post (patch)

```ts
await client.records.patch(appId, postsId, post.id, {
  published: true,
  published_at: new Date().toISOString(),
});
```
