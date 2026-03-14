# Push System

Send push notifications to FCM and APNS.

## Flow

1. App registers device token via `push.register`
2. Backend stores installation (token, platform, user, channels)
3. Send via `push.send` to users, channels, or broadcast
4. Jobs queue delivery to FCM/APNS

## Payload

```json
{
  "title": "New message",
  "body": "You have a new message",
  "data": { "type": "chat", "id": "123" },
  "user_ids": [1, 2],
  "channels": ["news"]
}
```

## Platforms

- **Android** — FCM
- **iOS** — APNS (via FCM or direct)

## Installations

Each device = one installation. Linked to app user (optional) and channels.
