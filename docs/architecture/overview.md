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
| **Installation** | Device registration (token, platform); server key only. Push delivery is **excluded** from Core 1.0 (`501 PUSH_UNAVAILABLE`). |
| **Cloud Function** | **Excluded** from Core 1.0: create, activate and invoke answer `503 CLOUD_CODE_DISABLED`. |
| **Hook** | **Excluded** from Core 1.0 together with cloud functions. |
| **Realtime Subscription** | Query-scoped LiveQuery subscription (**Beta**). |

## Data flow

```
Client (SDK/API)
    ↓
Laravel API (middleware: app key, session)
    ↓
Controllers → Services → Repositories
    ↓
PostgreSQL 16 (records in a single table partition)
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
