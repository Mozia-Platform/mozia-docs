# Realtime (LiveQuery) (iOS)

Subscribe to record changes with LiveQuery. The iOS SDK uses the REST subscription API; WebSocket event delivery requires a compatible broadcaster and client integration.

## Setup

Configure `LiveQueryConfig` for your broadcaster connection if you install one:

```swift
let lqConfig = LiveQueryConfig(
    config: mozia.config,
    reverbKey: "your-reverb-key",
    reverbHost: "reverb.your-server.com",
    reverbPort: 443,
    reverbSecure: true
)
```

## Subscribe

```swift
var callbacks = LiveQueryCallbacks()
callbacks.onEnter = { record in print("created", record) }
callbacks.onUpdate = { record in print("updated", record) }
callbacks.onLeave = { record in print("deleted", record) }

let unsubscribe = try await mozia.livequerySubscribe(
    appId: 1.asAppId,
    collection: "posts",
    query: [
        "where": ["status": "published"],
        "order": "-created_at"
    ],
    callbacks: callbacks
)
```

## Events

| Callback | Event | When |
|----------|-------|------|
| `onEnter` | record.created | New record matches query |
| `onUpdate` | record.updated | Existing record updated and still matches |
| `onLeave` | record.deleted | Record deleted |

## Unsubscribe

```swift
try await unsubscribe()
```

## Query matching

The backend filters events server-side. Only records that match your `where` and pass ACL are sent to your client.

## Backend requirements

- A compatible broadcaster must be installed and running separately
- Set the matching broadcast driver in `.env`
- `POST /api/broadcasting/auth` for private channel auth
