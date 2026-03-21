# Quick Start

Get Mozia running in 5 minutes. One tutorial, end-to-end.

## 1. Install Mozia

```bash
git clone https://github.com/Mozia-Platform/mozia.git
cd mozia
cp .env.example .env
php artisan key:generate
./vendor/bin/sail up -d
./vendor/bin/sail artisan migrate
./vendor/bin/sail npm install && ./vendor/bin/sail npm run build
```

Visit `http://localhost` and create an account.

## 2. Create an app

In the dashboard, create an app (e.g. "My App"). Go to **Settings → App Keys** and create a key. Copy it.

## 3. Create a collection

Create a collection named `posts` via the dashboard or API.

**CLI alternative:** Install `mozia-cli` and run `mozia login`, then `mozia collections create --app 1 --name posts`. See [CLI docs](/cli/installation).

## 4. Install the SDK

```bash
npm install @mozia/js
```

## 5. Create a record

```ts
import { Mozia } from '@mozia/js';

const mozia = new Mozia({
  serverURL: 'http://localhost:8000',
  appKey: 'your-app-key',
});

const appId = 1;
const collectionId = 1; // from dashboard

const { data: record } = await mozia.records.create(appId, collectionId, {
  title: 'Hello Mozia',
  body: 'My first post',
  likes: 0,
});

console.log(record.id); // e.g. 42
```

## 6. Query records

```ts
const { data: records } = await mozia.records.query(appId, collectionId, {
  where: { likes: { $gte: 0 } },
  order: '-created_at',
  limit: 10,
});
```

## 7. Subscribe to realtime (optional)

The subscribe API is available in the OSS core. For actual WebSocket delivery, install and operate a compatible broadcaster such as Laravel Reverb separately.

```ts
const unsubscribe = await mozia.livequery.subscribe(
  appId,
  'posts', // collection name
  { where: { likes: { $gt: 10 } } },
  {
    onEnter: (r) => console.log('created', r),
    onUpdate: (r) => console.log('updated', r),
    onLeave: (r) => console.log('deleted', r),
  }
);

// later: await unsubscribe();
```

## Done

You now have:

- Mozia running locally
- An app with a collection
- Records created and queried via SDK
- Optional realtime subscription setup

Next: [Installation](/getting-started/installation) for production setup, or [SDK](/sdk/javascript) for full API reference.
