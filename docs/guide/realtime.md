# Realtime

::: warning Beta
Realtime is **Beta** in Mozia Core 1.1. Delivery is **best effort and at most once**: an event
can be lost, and is never delivered twice, and events carry no ordering guarantee. Build on it
for live updates, not as a source of truth — query the API when a subscription becomes ready
and again whenever a client reconnects, and apply events idempotently by record id.
:::

## Architecture

Realtime uses a WebSocket transport that speaks the Pusher protocol (Reverb, Soketi or
Pusher). Core issues the channel and authorises the subscription; the client connects to
the transport directly.

The REST endpoints involved:

| Endpoint | Purpose |
| --- | --- |
| `POST /api/apps/{app}/realtime/subscribe` | Register a subscription, returns the channel |
| `POST /api/apps/{app}/broadcasting/auth` | Authorise the socket for that channel |
| `POST /api/apps/{app}/realtime/heartbeat` | Keep the connection registered |
| `POST /api/apps/{app}/realtime/unsubscribe` | Drop one subscription |
| `POST /api/apps/{app}/realtime/disconnect` | Drop the connection |

These routes read `X-Mozia-App-Key` and, for an app user, `X-Mozia-Session-Token`.

```mermaid
graph TD
    Client[Client SDK]
    Subscribe["POST /realtime/subscribe"]
    Manager[Subscription manager]
    Transport[Pusher-protocol transport]
    Auth["POST /broadcasting/auth"]
    Broadcaster[Realtime broadcaster]
    Matcher[Query matcher]
    ACL[Access check]

    Client -->|1. subscribe| Subscribe
    Subscribe --> Manager
    Manager -->|2. channel and id| Client
    Client -->|3. connect| Transport
    Client -->|4. authorise| Auth
    Transport -->|5. private channel| Client

    RecordChange[Record created, updated or deleted] --> Broadcaster
    Broadcaster -->|6. find subscriptions| Manager
    Broadcaster --> Matcher
    Matcher --> ACL
    ACL -->|7. send| Transport
    Transport -->|8. event| Client
```

### Protocol

The SDKs do this for you:

1. The client picks a connection id and registers the subscription:
   `POST /api/apps/{app}/realtime/subscribe` with `{collection, where?, order?}` (the collection
   **name**) and the headers `X-Mozia-App-Key`, `X-Mozia-Session-Token` (for an app user) and
   `X-Connection-Id`. Core answers `201` with `subscription_id` and a private channel
   `private-realtime.<token>`, or `503 REALTIME_UNAVAILABLE` without a transport.
2. It connects to the transport at `ws(s)://<host>:<port>/app/<reverb key>?protocol=7` and
   receives a `socket_id`.
3. It authorises the channel: `POST /api/apps/{app}/broadcasting/auth` with `socket_id` and
   `channel_name` and the same headers, including the same `X-Connection-Id`, then sends
   `pusher:subscribe` with the returned `auth`.
4. Events arrive on the channel.
5. Every ~60 s it calls `POST /api/apps/{app}/realtime/heartbeat`; a subscription not renewed for
   120 s expires. After a reconnect it subscribes again.
6. To stop: `POST /api/apps/{app}/realtime/unsubscribe` `{collection, subscription_id}` and
   `pusher:unsubscribe`.

### Events

| Event | When |
| --- | --- |
| `record.created` | A new record matches the query |
| `record.updated` | An updated record still matches |
| `record.deleted` | A matching record was deleted |
| `record.removed` | A record no longer matches the query, or is no longer visible to you |

`record.removed` carries only the record id. Event data arrives as a JSON string, as the Pusher
protocol delivers it. Each subscription has its own channel, `private-realtime.<token>`.

## Who receives what

- Subscribing needs read access to the collection. A collection the caller cannot read
  answers `404`, exactly like a collection that does not exist.
- Each channel belongs to one subscriber. Another principal asking to authorise it is
  refused with `403`.
- Access is checked again **for every event, for every subscriber**, when the event is
  sent. A subscriber receives only records it may read, with fields hidden from it removed.
  A session revoked after subscribing stops receiving events.
- Revoking a collection's permissions **stops delivery immediately, but does not disconnect the
  client**: the heartbeat keeps succeeding and events simply stop. There is no event for this, by
  design. If connected clients must notice, revoke their sessions or rotate the key.

## Delivery

- A record write queues **one** job per event on the `realtime` queue, after the write's
  database transaction commits. A write that rolls back is never announced.
- That job sends to the transport directly. Nothing goes through the `default` queue.
- If the transport cannot be reached, the job logs `Realtime transport unreachable; event
  dropped.` once, skips the remaining subscribers of that event, and ends. Nothing is
  retried and nothing lands in `failed_jobs`. Events written during an outage are **not**
  delivered later.
- A record write never fails because realtime did: the write has committed before any of
  this runs, and a queue that refuses the job is logged, not reported to the client.

## Setup

1. Run a Pusher-protocol server, for example Reverb (`php artisan reverb:start`, or your
   own process manager).
2. Configure the transport: `BROADCAST_CONNECTION=reverb` with `REVERB_APP_ID`,
   `REVERB_APP_KEY`, `REVERB_APP_SECRET`, `REVERB_HOST`, `REVERB_PORT`, `REVERB_SCHEME`.
3. Run a worker on the realtime queue: `php artisan queue:work --queue=realtime`. The
   Docker image runs one.
4. Point clients at the transport (`reverbKey`, `reverbHost`, `reverbPort`, `reverbSecure`
   in the SDKs).

`php artisan mozia:deployment-check` reports `realtime` `OK` once the transport is
configured.

## What happens without a transport

With `BROADCAST_CONNECTION=log` — the Quick Start default — there is **no transport**, and
that is a supported deployment mode. `mozia:deployment-check` reports:

```
realtime  UNAVAILABLE  This deployment has no realtime transport ...
```

Subscription attempts are refused with **`503`** and the code `REALTIME_UNAVAILABLE`, and
record writes queue no realtime work at all.

## From the JavaScript SDK

Pass your transport's settings explicitly — there is no safe default:

```ts
import { Mozia } from '@mozia/js';

const mozia = new Mozia({
  serverURL: 'https://your-mozia-server.com',
  appKey: 'YOUR_CLIENT_KEY',
  reverbKey: 'your-reverb-key',
  reverbHost: 'reverb.your-server.com',
  reverbPort: 443,
  reverbSecure: true,
});

const unsubscribe = await mozia.withSession(sessionToken).livequery.subscribe(
  appId,
  'posts', // collection name
  { where: { status: 'published' }, order: '-created_at' },
  {
    onEnter: (record) => console.log('created', record),
    onUpdate: (record) => console.log('updated', record),
    onLeave: (record) => console.log('deleted or removed', record),
    onError: (error) => console.error('subscription failed', error),
  },
);

// later
await unsubscribe();
```

Always pass `onError`: a subscription can be refused when you open it (a collection you may not
read answers `404`, like one that does not exist) or lost later, and without a handler both look
like a collection where nothing happens. In `@mozia/js` 0.4.0 a missing `reverb*` option rejects
locally with `REALTIME_NOT_CONFIGURED` before any request.

With DevTools enabled, [Realtime Tester](/devtools/realtime-tester) and
[Subscription Visualizer](/devtools/subscription-visualizer) help debug subscriptions.

## Verification status

| Verified | Where |
| --- | --- |
| Two clients against a running Reverb: authorised delivery, refused subscription, per-recipient record ACL and field redaction, revocation between events, no delivery to a third socket (19/19 checks) | Mozia Core 1.1.0 qualification in CI, PHP 8.2 and 8.4 with PostgreSQL 16 |
| `@mozia/js` 0.3.0 against the 1.1.0 release candidate: Sign out everywhere and key revocation end live subscriptions | Local probe, 10/10 checks |
| Transport down, transport absent, realtime queue refusing jobs: writes succeed, no failed jobs | Core 1.0.0 qualification |

- The **Flutter** SDK (1.0.0) opens the socket before it registers the
  subscription with Core, so with no transport running it reports a transport error (code
  `REALTIME_TRANSPORT_UNAVAILABLE`, status 0) rather than the REST `503`. It still registers
  and authorises every channel through Core.
- The **iOS** and **Android** SDKs (1.0.0) register the subscription with Core first, so a
  deployment without a transport refuses it with the REST `503`. Their live suites against
  Core 1.1.0 include subscribe, delivery, owner scoping, refusals and recovery after a Reverb
  restart.
