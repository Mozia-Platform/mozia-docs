# Realtime (LiveQuery) (Android)

Subscribe to record changes with LiveQuery. The Android SDK uses the REST subscription API; WebSocket event delivery requires a compatible broadcaster and custom client integration.

## Subscribe

```kotlin
val unsubscribe = mozia.livequery.subscribe(
    appId = 1,
    collection = "posts",
    where = mapOf("status" to "published"),
    order = "-created_at"
)
```

## Unsubscribe

```kotlin
unsubscribe()
```

The `subscribe` method returns a suspend function. Call it from a coroutine to unsubscribe:

```kotlin
// In a coroutine
launch {
    val unsubscribe = mozia.livequery.subscribe(1, "posts", mapOf("status" to "published"), "-created_at")
    // ... when done
    unsubscribe()
}
```

## Events

WebSocket event handling (onEnter, onUpdate, onLeave) requires integrating with a compatible broadcaster in your app. The REST `subscribe` call creates the subscription; connect to the returned channel for realtime events.

| Callback | Event | When |
|----------|-------|------|
| onEnter | record.created | New record matches query |
| onUpdate | record.updated | Existing record updated and still matches |
| onLeave | record.deleted | Record deleted |

## Query matching

The backend filters events server-side. Only records that match your `where` and pass ACL are sent to your client.

## Backend requirements

- A compatible broadcaster must be installed and running separately
- Set the matching broadcast driver in `.env`
- `POST /api/broadcasting/auth` for private channel auth
