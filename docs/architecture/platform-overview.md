# Platform Overview

High-level architecture of Mozia. See how components connect.

## Architecture diagram

```mermaid
graph TD
    subgraph Client
        ClientApp[Client App]
        SDK[SDK / REST]
    end

    subgraph Mozia API
        MoziaAPI[Mozia API]
        Auth[Auth]
        Collections[Collections]
        Records[Records]
        Files[Files]
        Push["Push (Beta 1.3.0; off by default: 501)"]
        CloudFunctions["Cloud Functions (excluded in 1.0: 503)"]
    end

    subgraph Storage
        Postgres[(PostgreSQL)]
        Redis[(Redis)]
        FileStorage[File Storage]
    end

    subgraph Realtime
        EventBus[Event Bus]
        RealtimeSystem[Realtime System]
        Transport[Optional WebSocket Transport]
    end

    subgraph DevTools
        Dashboard[Dashboard]
        QueryPlayground[Query Playground]
        APIDebugger[API Debugger]
    end

    ClientApp --> SDK
    SDK --> MoziaAPI

    MoziaAPI --> Auth
    MoziaAPI --> Collections
    MoziaAPI --> Records
    MoziaAPI --> Files
    MoziaAPI --> Push
    MoziaAPI --> CloudFunctions

    Collections --> Postgres
    Records --> Postgres
    Auth --> Postgres
    Files --> FileStorage

    MoziaAPI --> EventBus
    EventBus --> RealtimeSystem
    RealtimeSystem --> Transport
    Transport -->|events| SDK

    Dashboard --> MoziaAPI
    QueryPlayground --> Postgres
    APIDebugger --> MoziaAPI
```

## Data flow

1. **Client** → SDK or REST → **Mozia API**
2. **Auth** validates app key / session
3. **Collections** → **Records** → **PostgreSQL**
4. **Files** → **File Storage** (local, S3, etc.)
5. **Push** → answers `501 PUSH_UNAVAILABLE` in Mozia Core; nothing is sent to FCM or APNs
6. **Cloud Functions** → answer `503 CLOUD_CODE_DISABLED` in Mozia Core; no hooks run
7. **Record events** → **Event Bus** → **Realtime System** → optional websocket transport → subscribed clients

## Key components

| Component | Role |
|-----------|------|
| **Mozia API** | Laravel REST API, app-scoped |
| **Auth** | App keys, sessions, ACL |
| **PostgreSQL 16** | Collections, records, users, JSONB |
| **Redis** | Cache, queue, sessions |
| **Event Bus** | RecordCreated, RecordUpdated, RecordDeleted |
| **Realtime (Beta)** | Subscription manager, query matcher, ACL-aware broadcast |
| **Realtime transport** | Optional websocket server such as Laravel Reverb |
| **DevTools** | Dashboard debugging tools, off by default |

## Next

- [Event System](/architecture/event-system)
- [Realtime](/guide/realtime#architecture)
- [How a query runs](/guide/data#how-a-query-runs)
