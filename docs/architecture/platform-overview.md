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
        Push[Push]
        CloudFunctions[Cloud Functions]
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
5. **Push** → **Redis** queue → FCM/APNS
6. **Cloud Functions** → PHP hooks / logic
7. **Record events** → **Event Bus** → **Realtime System** → optional websocket transport → subscribed clients

## Key components

| Component | Role |
|-----------|------|
| **Mozia API** | Laravel REST API, app-scoped |
| **Auth** | App keys, sessions, ACL |
| **PostgreSQL** | Collections, records, users, JSONB |
| **Redis** | Cache, queue, sessions |
| **Event Bus** | RecordCreated, RecordUpdated, RecordDeleted |
| **Realtime** | Subscription manager, query matcher, ACL-aware broadcast |
| **Realtime transport** | Optional websocket server such as Laravel Reverb |
| **DevTools** | Dashboard debugging tools |

## Next

- [Event System](/architecture/event-system)
- [Realtime Architecture](/architecture/realtime-architecture)
- [Query Engine](/architecture/query-engine)
