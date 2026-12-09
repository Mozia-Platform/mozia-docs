# Architecture Overview

Mozia Core is a Laravel 12 application on PostgreSQL 16, with Redis for cache, sessions and queues.

## Core concepts

| Concept | Description |
|---------|-------------|
| **App** | Top-level container. All data belongs to an app. |
| **Collection** | Schema-flexible table. Holds records. |
| **Record** | Document with `data` (JSON) and optional ACL. |
| **App User** | End user. Authenticated via signup/login. |
| **Session** | App user session. Token for API requests. |
| **Installation** | Device registration (token, platform); **self-service via the app-user session** (`/me/installation`). Push delivery is **Beta** (new in Core 1.3.0, **disabled by default**): `push/send` answers `501 PUSH_UNAVAILABLE` until an operator enables push for the app. |
| **Cloud Function** | **Excluded** from Mozia Core: create, activate and invoke answer `503 CLOUD_CODE_DISABLED`. |
| **Hook** | **Excluded** from Mozia Core together with cloud functions. |
| **Realtime Subscription** | Query-scoped LiveQuery subscription (**Beta**). |

## Data flow

```
Client (SDK/API)
    ↓
Laravel API (middleware: app key, session)
    ↓
Controllers → Services → Repositories
    ↓
PostgreSQL 16 (records partitioned by collection; see Operations → Partitioning)
    ↓
Events (RecordCreated, RecordUpdated, RecordDeleted, CollectionCreated)
    ↓
Listeners (realtime broadcast, cache invalidation, version history, partition creation)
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
