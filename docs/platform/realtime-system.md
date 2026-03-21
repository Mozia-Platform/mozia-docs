# Realtime System

Mozia stores query-scoped, ACL-aware subscriptions and emits broadcast events for matching record changes. WebSocket delivery is optional and requires a compatible broadcaster.

## Flow

1. Client calls `POST /realtime/subscribe` with collection, where, order
2. Backend registers subscription and returns channel name
3. Client connects to a compatible broadcaster and subscribes to the private channel
4. Backend broadcasts `record.created`, `record.updated`, `record.deleted` when records change
5. Query matcher filters events—only matching records are sent
6. ACL check ensures subscriber has read access

## Events

| Event | Payload |
|-------|---------|
| record.created | Full record |
| record.updated | Full record |
| record.deleted | Record ID |

## Channel format

`private-apps.{appId}.collections.{collectionId}`

## Debugging

Use **Realtime Tester** and **Subscription Visualizer** in DevTools.
