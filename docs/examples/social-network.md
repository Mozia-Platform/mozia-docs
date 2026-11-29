# Social Network with Mozia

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

Build a social backend: users, posts, likes, comments, follows. Realtime for new posts, likes, and notifications.

## Collections

| Collection | Purpose |
|------------|---------|
| `users` | User profiles (or use built-in app users) |
| `posts` | User posts |
| `likes` | Post likes |
| `comments` | Post comments |
| `follows` | User follow relationships |

## Schema

**posts**

```json
{
  "user_id": 1,
  "text": "Hello world!",
  "likes_count": 0,
  "comments_count": 0,
  "created_at": "2024-03-14T12:00:00Z"
}
```

**likes**

```json
{
  "post_id": 42,
  "user_id": 1,
  "created_at": "2024-03-14T12:00:00Z"
}
```

**comments**

```json
{
  "post_id": 42,
  "user_id": 1,
  "text": "Nice post!",
  "created_at": "2024-03-14T12:00:00Z"
}
```

**follows**

```json
{
  "follower_id": 1,
  "following_id": 2,
  "created_at": "2024-03-14T12:00:00Z"
}
```

## Create post

```ts
const { data: post } = await mozia.records.create(appId, postsId, {
  user_id: userId,
  text: 'Hello world!',
  likes_count: 0,
  comments_count: 0,
  created_at: new Date().toISOString(),
});
```

## Like post

```ts
await mozia.records.create(appId, likesId, {
  post_id: post.id,
  user_id: userId,
  created_at: new Date().toISOString(),
});
```

Do not keep `likes_count` up to date from the client. Core has no atomic increment, so two
likes at the same moment can overwrite each other, and a post the liker did not create is
not writable by them (`404`) unless its ACL lists them in `acl.write.app_users`. Count the
`likes` records for the post instead (`records.query` with `where: { post_id: post.id }`),
or maintain the counter from your own backend.

## Add comment

```ts
await mozia.records.create(appId, commentsId, {
  post_id: post.id,
  user_id: userId,
  text: 'Nice post!',
  created_at: new Date().toISOString(),
});
```

## Feed (posts from followed users)

```ts
// 1. Get followed user IDs
const { data: follows } = await mozia.records.query(appId, followsId, {
  where: { follower_id: userId },
  limit: 100,
});
const followingIds = follows.map((f) => f.data.following_id);

// 2. Query posts (simplified: use $in when supported)
const { data: feed } = await mozia.records.query(appId, postsId, {
  where: { user_id: { $in: followingIds } },
  order: '-created_at',
  limit: 20,
});
```

## Realtime: new posts from followed users

```ts
const unsubscribe = await mozia.livequery.subscribe(
  appId,
  'posts',
  { where: { user_id: { $in: followingIds } }, order: '-created_at' },
  {
    onEnter: (post) => prependToFeed(post),
  }
);
```

## Realtime: likes on my posts

```ts
const myPostIds = [42, 43, 44];

await mozia.livequery.subscribe(
  appId,
  'likes',
  { where: { post_id: { $in: myPostIds } } },
  {
    onEnter: (like) => showLikeNotification(like),
  }
);
```

## Realtime: new comments

```ts
await mozia.livequery.subscribe(
  appId,
  'comments',
  { where: { post_id: post.id }, order: 'created_at' },
  {
    onEnter: (comment) => appendComment(comment),
  }
);
```
