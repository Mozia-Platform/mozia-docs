# Social Network with Mozia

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

// Increment likes_count with a patch (cloud hooks are not available in Mozia Core)
await mozia.records.patch(appId, postsId, post.id, {
  likes_count: post.data.likes_count + 1,
});
```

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
