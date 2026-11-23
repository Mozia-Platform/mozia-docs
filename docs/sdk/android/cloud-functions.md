# Cloud Functions (Android)

::: danger Not available in Mozia Core 1.0
Cloud Code — cloud functions and lifecycle hooks such as `beforeSave` / `afterSave` —
is **excluded** from Core 1.0. No server-side code runs.
:::

## What the server does

- Creating, activating or invoking a function or hook answers
  **`503 CLOUD_CODE_DISABLED`**. Listing, deleting and deactivating still work.
- The `functions` and `hooks` routes accept only a server key (`X-Mozia-Api-Key`) with
  the matching capability, or a dashboard session. A request carrying only an app key
  (`X-Mozia-App-Key`) gets **`401 UNAUTHENTICATED`**.

Run server-side logic in your own backend, calling the REST API with a server key.

See Core's [Supported features](https://github.com/Mozia-Platform/mozia-core/blob/main/docs-site/guide/features.md)
and [Core 1.0 at a glance](/core-1-0).

## In the client SDKs

A client app must never hold a server key, so the client SDKs do not offer this
feature. In the candidates (`@mozia/js` 0.3.0; React Native, Flutter, iOS and Android
0.2.0) the `functions` methods remain only for source compatibility. They are deprecated and
fail **locally, without sending a request**, with the SDK's error type, code
`CLIENT_UNSUPPORTED`, no HTTP status, and a message saying that the feature requires a
server key.
