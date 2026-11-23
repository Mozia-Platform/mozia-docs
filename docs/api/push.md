# Push API

::: danger Not available in Mozia Core 1.0
Push notifications are **excluded** from Core 1.0. Nothing is sent to FCM or APNs.
:::

## What the server does

- `POST /api/apps/{app}/push/send` answers **`501 PUSH_UNAVAILABLE`** and queues nothing.
- `push/send` and the device `installations` routes accept only a server key
  (`X-Mozia-Api-Key`) or a dashboard session. A request carrying only an app key
  (`X-Mozia-App-Key`) gets **`401 UNAUTHENTICATED`**.
- Device installations can still be stored with a server key, but nothing is delivered
  to them.

See Core's [Supported features](https://github.com/Mozia-Platform/mozia-core/blob/main/docs-site/guide/features.md)
and [Core 1.0 at a glance](/core-1-0).

The CLI, which runs with your developer credentials, reports these `501` / `503`
answers as they are.
