# Blog API with Mozia

Build a blog backend: posts, comments, users. Realtime comments, query posts, publish.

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
  appKey: 'your-app-key',
});

const appId = 1;
const postsId = 1;
const commentsId = 2;
```

## Create post

```ts
const { data: post } = await mozia.records.create(appId, postsId, {
  title: 'Hello World',
  body: 'My first blog post.',
  author_id: 1,
  published: true,
  published_at: new Date().toISOString(),
});
```

## Query published posts

```ts
const { data: posts } = await mozia.records.query(appId, postsId, {
  where: { published: true },
  order: '-published_at',
  limit: 20,
});
```

## Add comment

```ts
await mozia.records.create(appId, commentsId, {
  post_id: post.id,
  user_id: 1,
  body: 'Nice post!',
});
```

## Realtime comments

```ts
const unsubscribe = await mozia.livequery.subscribe(
  appId,
  'comments',
  { where: { post_id: post.id } },
  {
    onEnter: (r) => console.log('New comment', r),
  }
);
```

## Publish post (patch)

```ts
await mozia.records.patch(appId, postsId, post.id, {
  published: true,
  published_at: new Date().toISOString(),
});
```
