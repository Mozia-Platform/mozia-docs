# JavaScript SDK

`@mozia/js` — browser and Node, ESM, with TypeScript declarations.

::: tip Published
`@mozia/js` **0.5.0**, the version this page describes, ships with Core 1.3.0
and is **published** on npm. `npm install @mozia/js@^0.5.0`
installs it. The earlier 0.1.0–0.4.0 previews that reached npm are older clients;
0.4.0 carried a breaking type change (record `data` is no longer declared always present),
which 0.5.0 keeps.
:::

## Verified

- Automated tests for request contracts and error mapping.
- The 0.3.0 line installed into a clean project: ESM import resolves and
  TypeScript declarations typecheck under `nodenext` and `bundler` with `strict`;
  Node 18, 20, 22 and 24. Re-verification of the current 0.5.0 build against Core 1.3.0 is pending.
- Live HTTP against **Core 1.0.0 (`v1.0.0`) on PostgreSQL 16**: the live suite (48
  tests), realtime through Reverb (55 passed, 2 skipped by design), the SDK in headless
  Chromium against the live server (23) and the rate-limit check (1) pass.
- Browser smoke tests (26) pass.

## Usage (0.5.0)

```ts
import { Mozia } from '@mozia/js';

const mozia = new Mozia({
  serverURL: 'https://your-mozia-server.com',
  appKey: 'your-public-app-key',
});

// Signup takes `name`, not `username`; the password needs at least 8 characters.
await mozia.auth.signup(appId, {
  name: 'Ada Lovelace',
  email: 'user@example.com',
  password: 'correct horse battery staple',
  passwordConfirmation: 'correct horse battery staple',
});

const { data } = await mozia.auth.login(appId, {
  email: 'user@example.com',
  password: 'correct horse battery staple',
});

const client = mozia.withSession(data.session_token);
const records = await client.records.query(appId, collectionId, {
  where: { flag: true },
  limit: 10,
});
```

`collectionId` is the collection's **numeric id**. Live queries
(`livequery.subscribe`) name the collection instead, and need the transport settings
— `reverbKey`, `reverbHost`, `reverbPort`, `reverbSecure` — set explicitly. Realtime is
**Beta**.

Surfaces: `auth`, `records`, `files`, `livequery`. Errors are raised as `MoziaError`,
carrying `status`, `code`, per-field `errors` and `retryAfter`.

**Sending** push and running `functions` are not available to a client: Mozia Core serves push
*sending* only to a server key (where it answers `501` until push is enabled) and functions only
to a dashboard session, and neither must ever ship in a client. Since 0.4.0 the `push` and
`functions` methods are deprecated and fail **locally, without a request**, with `MoziaError`
code `CLIENT_UNSUPPORTED` and no HTTP status. Registering **this device** for push is a published
client capability — use `installations.*` (app-user session); Push is **Beta** and disabled by
default ([Push — JavaScript SDK](/push/sdk-javascript)).

## API overview

| Namespace | Methods |
| --- | --- |
| `auth` | `signup`, `login`, `logout`, `me`, `withSession` |
| `records` | `query`, `get`, `create`, `update`, `patch`, `delete` |
| `files` | `list`, `upload`, `download`, `getUrl`, `delete` |
| `livequery` | `subscribe` (Realtime, **Beta**) |
| `installations` | `register`, `updateToken`, `updateMetadata`, `remove` — register this device for push (app-user session, `/me/installation`; Push is **Beta**). See [Push — JavaScript SDK](/push/sdk-javascript). |
| `push`, `functions` | deprecated; **sending** is server-side only, so these fail locally with `CLIENT_UNSUPPORTED` |

Record and file calls take the collection's **numeric id**; `livequery.subscribe` takes the
collection **name**. `mozia.withSession(token)` returns a client that sends the session on every
request. Guides: [Authentication](/guide/authentication), [Data](/guide/data),
[Files](/guide/files), [Realtime](/guide/realtime), [Errors](/api/errors).

## Known limitations

- The older 0.1.0 and 0.2.0 previews on npm declare no `author` or `repository` and are
  labelled MIT; the published builds (0.4.0 and later, including 0.5.0) are Apache-2.0 and declare both.
