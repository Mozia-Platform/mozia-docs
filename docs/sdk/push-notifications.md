# Push Notifications

Send push notifications via FCM and APNS.

## Send

```ts
await mozia.push.send(appId, {
  title: 'New message',
  body: 'You have a new message',
  data: { type: 'chat', id: '123' },
  user_ids: [1, 2, 3],
  channels: ['news'],
});
```

## Register device

```ts
await mozia.push.register(appId, {
  device_token: 'fcm-token-or-apns-token',
  device_type: 'android', // or 'ios'
});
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
