# Realtime Architecture

::: warning Beta
Realtime is **Beta** in Core 1.0. Delivery is **best effort and at most once**: an event
can be lost (for example while the transport is down) and is never delivered twice.
Reload from the API when a client reconnects.
:::

## Flow diagram

```mermaid
graph TD
    Client[Client SDK]
    Subscribe[POST /api/apps/{app}/realtime/subscribe]
    Manager[RealtimeSubscriptionManager]
    Transport[Optional WebSocket Transport]
    Auth[POST /api/apps/{app}/broadcasting/auth]
    EventBus[Event Bus]
    Broadcaster[RealtimeEventBroadcaster]
    Matcher[QueryMatcher]
    ACL[ACL Check]

    Client -->|1. subscribe| Subscribe
    Subscribe --> Manager
    Manager -->|2. channel + id| Client
    Client -->|3. connect| Transport
    Client -->|4. auth| Auth
    Transport -->|5. private channel| Client

    RecordChange[Record Created/Updated/Deleted] --> EventBus
    EventBus --> Broadcaster
    Broadcaster -->|6. find subscriptions| Manager
    Broadcaster --> Matcher
    Matcher --> ACL
    ACL -->|7. broadcast| Transport
    Transport -->|8. event| Client
```

## Components

| Component | Role |
|-----------|------|
| RealtimeSubscriptionManager | Stores subscriptions (TTL 120 s, renewed by heartbeat) |
| RealtimeQueryMatcher | Checks if record matches subscription query |
| RealtimeEventBroadcaster | Listens to RecordCreated/Updated/Deleted, broadcasts |
| Realtime transport | Optional websocket server such as Laravel Reverb |
| RealtimeRecordEvent | Laravel broadcast event |

## Flow

1. The client picks a connection id and registers the subscription:
   `POST /api/apps/{app}/realtime/subscribe` with `{collection, where?, order?}` (the
   collection **name**) and the headers `X-Mozia-App-Key`, `X-Mozia-Session-Token` (for
   an app user) and `X-Connection-Id`. Core answers `201` with `subscription_id` and a
   private channel `private-realtime.<token>`. Without a realtime transport configured on
   the server, Core answers **`503 REALTIME_UNAVAILABLE`** instead.
2. It connects to the Pusher-protocol transport (Laravel Reverb) at
   `ws(s)://<host>:<port>/app/<reverb key>?protocol=7` and receives a `socket_id`.
3. It authorises the channel: `POST /api/apps/{app}/broadcasting/auth` with `socket_id`
   and `channel_name` and the same headers, including the same `X-Connection-Id`, then
   sends `pusher:subscribe` with the returned `auth`.
4. Events arrive on the channel: `record.created`, `record.updated`, `record.deleted`
   and `record.removed`.
5. Every ~60 s it calls `POST /api/apps/{app}/realtime/heartbeat`; a subscription not
   renewed for 120 s expires. After a reconnect it subscribes again.
6. To stop: `POST /api/apps/{app}/realtime/unsubscribe` `{collection, subscription_id}`
   and `pusher:unsubscribe`.

On the server, a record write queues one job per event on the `realtime` queue after its
transaction commits; the job matches each subscription's query, re-checks access for
every subscriber, and sends to the transport. If the transport is unreachable the event
is dropped (logged once), never retried.

## Channel format

`private-realtime.<token>` — one private channel per subscription, issued by Core.
