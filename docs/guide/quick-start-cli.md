# Quick Start with the CLI

The same first steps as the [Quick Start](/guide/quick-start), driven from the command line and
the JavaScript SDK instead of `curl`.

::: info Versions
This walkthrough uses `mozia-cli` **0.2.0** and `@mozia/js` **0.4.0**, the versions that ship
with the upcoming Core 1.2.0 and are **publishing at launch** (not yet on npm). The tested install contract is Core's
[`docs/GETTING_STARTED.md`](https://github.com/Mozia-Platform/mozia-core/blob/main/docs/GETTING_STARTED.md).
:::

## 1. Install Mozia

Follow the [Quick Start](/guide/quick-start) up to the first administrator: build the image from
source, start PostgreSQL 16, migrate, and create the administrator with
`php artisan mozia:bootstrap-admin` (`docker exec -i -u www-data …` in Docker). Dashboard
registration is off by default.

## 2. Install the CLI and log in

```bash
npm install -g mozia-cli@0.2.0
mozia login --server http://localhost:8080
```

Log in with the administrator you created.

## 3. Create an app

Create a blog app with starter collections:

```bash
mozia apps create --name "My Blog" --template blog
```

This creates an app plus `posts` and `comments` collections, and prints the app's **public client
key once**, before anything else. Copy it now: the server keeps only a hash, so it cannot be shown
again. Add `--with-server-key` to also get a secret server key.

## 4. List collections

```bash
mozia collections list --app 1
```

Note the `posts` collection ID from the output.

## 5. Keys

The client key from step 3 is what your app ships. Create a server key only for your own backend,
scripts or CI:

```bash
mozia keys create --app 1 --type rest_api_key --name backend
```

The value is printed once (`Raw key: …`); `mozia keys list --app 1` later shows fingerprints only.

::: danger Never ship a secret key in a client
`rest_api_key`, `write`, `admin` and `master_key` can write every record in the app, and
`webhook_key`, `read` and `file_key` are secret too. A key in a browser bundle or a mobile binary can be read out of it. Client applications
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

`--public-read` opens the collection to public keys, which then read only its records that
have no `read` grant: rows your backend writes without an ACL, never a record an app user
created ([What a key reads](/api/keys#what-a-key-reads)).

Run it with no flags to see where a collection currently stands:

```bash
mozia collections permissions --app 1 --collection 1
```

Skipping this step is the single most likely reason a first call returns 404.

## 6. Install the SDK

```bash
npm install @mozia/js@^0.4.0   # publishing at launch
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
  appKey: 'YOUR_CLIENT_KEY',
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
alone. Pass an ACL to share it with every signed-in app user the collection lets read
(`read.public: true` does not reach public keys or non-master server keys):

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
  appKey: 'YOUR_CLIENT_KEY',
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
- The app's one-time client key (and a server key, if you need one)
- Records created and queried via CLI or SDK
- Optional realtime subscription setup

Keep a queue worker running (the Docker image runs one per queue), and use the CLI plus JS SDK for the first 15 minutes. Add websocket delivery only when you're ready to operate a compatible broadcaster.

Next: [Deployment](/guide/deployment) for production setup, the
[CLI command reference](/sdks/cli-reference), or the [JavaScript SDK](/sdks/javascript).
