# Architecture Overview

Mozia is built on Laravel with PostgreSQL and Redis.

## Core concepts

| Concept | Description |
|---------|-------------|
| **App** | Top-level container. All data belongs to an app. |
| **Collection** | Schema-flexible table. Holds records. |
| **Record** | Document with `data` (JSON) and optional ACL. |
| **App User** | End user. Authenticated via signup/login. |
| **Session** | App user session. Token for API requests. |
| **Installation** | Push device registration (token, platform). |
| **Cloud Function** | Server-side logic. Invoked by name. |
| **Hook** | Lifecycle trigger (beforeSave, afterSave, etc.). |
| **Realtime Subscription** | Query-scoped LiveQuery subscription. |

## Data flow

```
Client (SDK/API)
    ↓
Laravel API (middleware: app key, session)
    ↓
Controllers → Services → Repositories
    ↓
PostgreSQL (partitioned by collection_id)
    ↓
Events (RecordCreated, etc.)
    ↓
Listeners (Realtime broadcast, Cache invalidation, Version history)
```

## Realtime flow

```
Client subscribes (REST) → SubscriptionManager
Record changes → RealtimeEventBroadcaster
    → QueryMatcher (filter)
    → ACL check
    → Broadcast to configured transport
Client receives via the chosen realtime transport
```
