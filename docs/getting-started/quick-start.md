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

Pick the key type by where the key will run.

```bash
# Client applications — browsers, mobile apps. Safe to ship.
mozia keys create --app 1 --type javascript_key

# Your own backend, scripts and CI only. Never ship this one.
mozia keys create --app 1 --type rest_api_key
```

Copy the returned raw key.

::: danger Never ship a secret key in a client
`rest_api_key`, `master_key`, `webhook_key` and `file_key` carry write access to every record in
the app. A key in a browser bundle or a mobile binary can be read out of it. Client applications
use a public key — `javascript_key`, `client_key` or `dotnet_key` — plus an app-user session.
:::

## 5b. Open the collection to your app's users

Nothing is readable or writable by default — not by signed-in users, not by the client key. Open
each collection your app actually needs, and nothing else:

```bash
# signed-in users manage their own rows
mozia collections permissions --app 1 --collection 1 --app-user create,read,update,delete

# ...or make it readable by anyone holding the client key
mozia collections permissions --app 1 --collection 1 --public-read
```

Run it with no flags to see where a collection currently stands:

```bash
mozia collections permissions --app 1 --collection 1
```

Skipping this step is the single most likely reason a first call returns 404.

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
  appKey: 'your-javascript-key',
});

const appId = 1;
const collectionId = 1; // from dashboard

// Writes need a signed-in app user: a public key alone returns 403.
const { data: auth } = await mozia.auth.login(appId, {
  email: 'user@example.com',
  password: 'secret',
});
const client = mozia.withSession(auth.session_token);

const { data: record } = await client.records.create(appId, collectionId, {
  title: 'Hello Mozia',
  body: 'My first post',
  likes: 0,
});

console.log(record.id); // e.g. 42
```

The record is owned by that app user and, with no explicit ACL, readable and writable by them
alone. Pass an ACL to share it:

```ts
await client.records.create(appId, collectionId, { title: 'Announcement' }, {
  acl: { read: { public: true } },
});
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
