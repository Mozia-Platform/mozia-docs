# Push Notifications (Android)

Send push notifications via FCM and APNS.

## Send

```kotlin
mozia.push.send(1, PushPayload(
    title = "New message",
    body = "You have a new message",
    data = mapOf("type" to "chat", "id" to "123"),
    userIds = listOf(1, 2, 3),
    channels = listOf("news")
))
```

## Register device

```kotlin
mozia.push.register(
    appId = 1,
    deviceToken = "fcm-token",
    deviceType = "android"
)
```

With optional parameters:

```kotlin
mozia.push.register(
    appId = 1,
    deviceToken = deviceToken,
    deviceType = "android",
    appUserId = 123,
    appVersion = "1.0.0",
    locale = "en_US",
    pushType = "fcm"
)
```

## Payload

| Field | Type | Description |
|-------|------|-------------|
| `title` | string | Notification title |
| `body` | string | Notification body |
| `data` | object | Custom payload |
| `user_ids` | number[] | Target users |
| `channels` | string[] | Target channels |

## FCM / APNS

Mozia supports both Firebase Cloud Messaging (FCM) and Apple Push Notification Service (APNS). Register device tokens via the `register` method and send to users or channels.
