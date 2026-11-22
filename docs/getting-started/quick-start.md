# Quick Start

Get Mozia running and querying data in under 15 minutes.

## 1. Install Mozia

```bash
git clone https://github.com/Mozia-Platform/mozia-core.git mozia
cd mozia
cp .env.example .env
php artisan key:generate
./vendor/bin/sail up -d
./vendor/bin/sail artisan migrate
./vendor/bin/sail npm install && ./vendor/bin/sail npm run build
```

Visit `http://localhost` and create an account.

## 2. Install the CLI and log in

```bash
npm install -g mozia-cli
mozia login --server http://localhost
```

## 3. Create an app

Create a blog app with starter collections:

```bash
mozia apps create --name "My Blog" --template blog
```

This creates an app plus `posts` and `comments` collections.

## 4. List collections

```bash
mozia collections list --app 1
```

Note the `posts` collection ID from the output.

## 5. Create an app key

```bash
mozia keys create --app 1 --type rest_api_key
```

Copy the returned raw key.

## 6. Install the SDK

```bash
npm install @mozia/js
```

## 7. Create a record

Using the CLI:

```bash
mozia records create --app 1 --collection 1 --data '{"title":"Hello Mozia","body":"My first post","likes":0}'
```

Or using the SDK:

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

## 8. Query records

```ts
const { data: records } = await mozia.records.query(appId, collectionId, {
  where: { likes: { $gte: 0 } },
  order: '-createdAt',
  limit: 10,
  includeTotal: false,
});
```

## 9. Subscribe to realtime (optional)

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
- An app created from a template
- Collections listed from the CLI
- An app key created from the CLI
- Records created and queried via CLI or SDK
- Optional realtime subscription setup

If you want the fastest developer loop, keep one terminal for:

```bash
./vendor/bin/sail artisan queue:work
```

And use the CLI plus JS SDK for the first 15 minutes. Add websocket delivery only when you're ready to operate a compatible broadcaster.

Next: [Installation](/getting-started/installation) for production setup, or [SDK](/sdk/javascript) for full API reference.
