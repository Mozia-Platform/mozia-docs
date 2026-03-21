# Realtime

Subscribe to record changes with LiveQuery. The OSS core stores subscriptions and emits broadcast events; WebSocket delivery requires a separately installed compatible broadcaster.

## How it works

1. Client calls **subscribe** API with collection + query (where, order)
2. Backend registers subscription
3. Client connects to a compatible websocket transport
4. When records change, backend broadcasts to matching subscriptions
5. Client receives `record.created`, `record.updated`, `record.deleted`

## Query matching

Only records that **match your query** are sent. Server-side filtering.

## ACL

Subscribers only receive events for records they have **read** access to.

## Events

| Event | When |
|-------|------|
| record.created | New record matches query |
| record.updated | Updated record still matches |
| record.deleted | Record deleted |

## Debugging

Use **Realtime Tester** and **Subscription Visualizer** in DevTools.
