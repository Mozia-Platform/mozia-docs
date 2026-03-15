# Push Notifications (iOS)

Send push notifications via FCM and APNS.

## Send

```swift
try await mozia.push.send(appId: 1.asAppId, payload: PushPayload(
    title: "New message",
    body: "You have a new message",
    data: ["type": "chat", "id": "123"],
    userIds: [1, 2, 3],
    channels: ["news"]
))
```

## Register device

```swift
try await mozia.push.register(
    appId: 1.asAppId,
    deviceToken: "apns-token-or-fcm-token",
    deviceType: "ios"
)
```

With optional parameters:

```swift
try await mozia.push.register(
    appId: 1.asAppId,
    deviceToken: deviceToken,
    deviceType: "ios",
    appUserId: 123,
    appVersion: "1.0.0",
    locale: "en_US",
    pushType: "apns"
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
