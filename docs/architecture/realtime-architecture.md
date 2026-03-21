# Realtime Architecture

## Flow diagram

```mermaid
graph TD
    Client[Client SDK]
    Subscribe[POST /realtime/subscribe]
    Manager[RealtimeSubscriptionManager]
    Transport[Optional WebSocket Transport]
    Auth[POST /broadcasting/auth]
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
| RealtimeSubscriptionManager | Stores subscriptions (in-memory or Redis) |
| RealtimeQueryMatcher | Checks if record matches subscription query |
| RealtimeEventBroadcaster | Listens to RecordCreated/Updated/Deleted, broadcasts |
| Realtime transport | Optional websocket server such as Laravel Reverb |
| RealtimeRecordEvent | Laravel broadcast event |

## Flow

1. Client POSTs to `/realtime/subscribe` with collection, where, order
2. RealtimeController creates RealtimeSubscription, stores in manager
3. Returns channel name and subscription_id
4. Client connects to the configured realtime transport and subscribes to the private channel
5. Client auth: POST `/api/broadcasting/auth` with app key
6. When record changes: RealtimeEventBroadcaster runs
7. Finds subscriptions for collection
8. For each: QueryMatcher.matches(record, query) + ACL check
9. Broadcasts RealtimeRecordEvent to the configured channel transport
10. Client receives event

## Channel format

`private-apps.{appId}.collections.{collectionId}`
