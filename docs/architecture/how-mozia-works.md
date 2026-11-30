# How Mozia Works

The lifecycle of a request from client to response.

## Request flow

```mermaid
graph TD
    Client[Client Request]
    API[Mozia API]
    Auth[Auth Validation]
    QueryEngine[Query Engine]
    Database[(PostgreSQL)]
    ACL[ACL Check]
    EventBus[Event Bus]
    Realtime[Realtime]
    Response[Response]

    Client --> API
    API --> Auth
    Auth --> QueryEngine
    QueryEngine --> Database
    API --> ACL
    ACL --> EventBus
    EventBus --> Realtime
    Realtime --> Clients[WebSocket Clients]
    API --> Response
```

## Step by step

### 1. Client request

SDK or REST sends a request with `X-Mozia-App-Key` (and optionally `X-Mozia-Session-Token`).

### 2. Auth validation

- App key is validated
- Session token (if present) identifies the app user
- Request is scoped to the app

### 3. Collection access

- Route resolves app and collection
- Permissions are checked: a key by its type's capabilities (e.g. `records.read`,
  `records.create`); an app user by the collection's `app_user_permissions`; a public key
  also by `public_key_permissions`; a dashboard account by its role

### 4. Query engine

For read operations:

- `where` is parsed into conditions
- Query builder applies filters, order, limit
- Cursor pagination if requested

### 5. ACL check

- Per-record ACL is evaluated
- User must have read access to see the record (app users have no roles: only
  `app_users` grants, `read.public` and their own records count for them)
- Other keys read only records with no `read` grant
- Master key bypasses ACL

### 6. Event emitted

On create/update/delete:

- `RecordCreated`, `RecordUpdated`, or `RecordDeleted` is dispatched
- Listeners run (version history, cache invalidation, realtime); Cloud Code hooks are not part of Mozia Core

### 7. Realtime broadcast

- RealtimeEventBroadcaster receives the event
- Finds subscriptions for the collection
- QueryMatcher filters: only matching records
- ACL check: only records the subscriber can read
- Broadcasts through the configured broadcaster → subscribed clients

### 8. Response

- JSON response returned to client
- Pagination metadata (cursor, total) if applicable

## Summary

| Step | What happens |
|------|--------------|
| 1 | Client sends request |
| 2 | Auth validates key/session |
| 3 | Collection + permissions checked |
| 4 | Query engine runs (for reads) |
| 5 | ACL filters records |
| 6 | Events emitted (for writes) |
| 7 | Realtime broadcasts to subscribers |
| 8 | Response returned |

## Next

- [Platform Overview](/architecture/platform-overview)
- [Realtime](/guide/realtime#architecture)
- [Event system](/architecture/event-system)
