# Quick Start

Get Mozia running and querying data.

::: info Versions
This walkthrough uses the **0.2.0** CLI and the **0.3.0** JavaScript SDK. Neither is
published yet: npm has `mozia-cli` 0.1.0 (no `keys` or `collections permissions`
commands) and `@mozia/js` 0.2.0. Core's own
[`docs/GETTING_STARTED.md`](https://github.com/Mozia-Platform/mozia-core/blob/main/docs/GETTING_STARTED.md)
does the same with `curl` only.
:::

## 1. Install Mozia

Follow [Installation](/getting-started/installation): build the image from source, start
PostgreSQL 16 and Redis, migrate, and create the first administrator with
`php artisan mozia:bootstrap-admin`. Dashboard registration is off by default.

## 2. Install the CLI and log in

```bash
npm install -g mozia-cli
mozia login --server http://localhost:8080
```

Log in with the administrator you created.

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
  serverURL: 'http://localhost:8080',
  appKey: 'your-javascript-key',
});

const appId = 1;
const collectionId = 1; // from dashboard

// Writes need a signed-in app user: a public key alone returns 403.
// (Create the user first with mozia.auth.signup — name, email, password of
// at least 8 characters, and passwordConfirmation.)
const { data: auth } = await mozia.auth.login(appId, {
  email: 'user@example.com',
  password: 'correct-horse-battery',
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
// A collection opened with --app-user is read through the session client.
const { data: records } = await client.records.query(appId, collectionId, {
  where: { likes: { $gte: 0 } },
  order: '-created_at',
  limit: 10,
  includeTotal: false,
});
```

## 9. Subscribe to realtime (optional, Beta)

Realtime needs a Pusher-protocol transport such as Laravel Reverb on the server; without
one, `subscribe` fails with `503 REALTIME_UNAVAILABLE`. Give the client your transport's
settings explicitly:

```ts
const live = new Mozia({
  serverURL: 'http://localhost:8080',
  appKey: 'your-javascript-key',
  sessionToken: auth.session_token,
  reverbKey: 'your-reverb-app-key', // REVERB_APP_KEY on the server
  reverbHost: 'localhost',           // where clients reach Reverb
  reverbPort: 8081,                  // your Reverb port — there is no default
  reverbSecure: false,               // true behind TLS
});

const unsubscribe = await live.livequery.subscribe(
  appId,
  'posts', // collection name
  { where: { likes: { $gt: 10 } } },
  {
    onEnter: (r) => console.log('created', r),
    onUpdate: (r) => console.log('updated', r),
    onLeave: (r) => console.log('deleted', r),
    onError: (e) => console.error('subscription failed', e),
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

Keep a queue worker running (the Docker image runs one per queue), and use the CLI plus JS SDK for the first 15 minutes. Add websocket delivery only when you're ready to operate a compatible broadcaster.

Next: [Installation](/getting-started/installation) for production setup, or [SDK](/sdk/javascript) for full API reference.
