# Blog API with Mozia

Build a blog backend: posts, comments, users. Realtime comments, query posts, publish.

::: info Before you run this
- Open each collection to app users first (`mozia collections permissions … --app-user`),
  or every call returns 404.
- A record an app user creates is readable and writable **only by its creator** unless the
  create call sets an `acl`. The post below sets one; the comment does not, so as written
  only its author sees it, in queries or in realtime. For data others must see, pass
  `{ acl: { read: { public: true } } }` (every signed-in app user the collection lets read,
  which with open signup means anyone who signs up; not public keys) or list readers in
  `acl.read.app_users`, as the fourth argument of `records.create`
  ([Concepts](/guide/concepts#record-and-field-acls)).
- `*Id` values are numeric collection ids; `livequery.subscribe` takes the collection
  name. Realtime is **Beta**.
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
