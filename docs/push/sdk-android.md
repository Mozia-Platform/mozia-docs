# Push — Android SDK

The Android SDK wraps FCM registration and the Mozia installation calls for Kotlin apps.
This page explains the lifecycle and the native responsibilities; the **exact Kotlin
method names and signatures are pending** and will be filled in from the Android SDK
itself.

::: danger Upcoming — not in the released packages
This describes the **candidate** Android SDK for the unreleased Core 1.3.0. Nothing is
published under the Android artifact coordinates yet ([SDK status](/sdks/)). Against a
released Core, no notification is sent.
:::

::: warning Signatures pending
The concrete Kotlin API (class names, method signatures, suspend vs. callback form) is not
finalised in this document. Do not treat the snippets below as literal API — they show the
**shape** of the flow. The exact signatures will replace the placeholders here.
:::

## What the app must do

Core stores and targets installations; it does not obtain tokens or show notifications.
Your Android app is responsible for:

1. **Requesting the notification permission** (`POST_NOTIFICATIONS` on Android 13+).
2. **Obtaining the FCM registration token** (`FirebaseMessaging.getInstance().token`) and
   handling refresh in `FirebaseMessagingService.onNewToken`.
3. **Handing the token to the Mozia SDK** to register the installation (with a valid
   session), using `deviceType: android` and `pushType: fcm`.
4. **Forwarding token changes** from `onNewToken` by updating the installation.
5. **Removing the installation on logout**, while the session is still valid.
6. **Displaying notifications** and handling taps.

The app's Firebase project must be the **same** one whose service-account credential is
configured as the app's FCM provider ([Provider setup](/push/providers#fcm-http-v1-firebase-service-account)).

## Flow (shape — signatures pending)

<!-- PENDING: exact Kotlin API from AndroidAgent — replace the placeholder names/signatures below -->

```kotlin
// PLACEHOLDER — not the final API. Awaiting exact signatures from the Android SDK.
class AppMessagingService : FirebaseMessagingService() {
  override fun onNewToken(token: String) {
    // Register / update the installation with Mozia (requires a session).
    // PENDING exact Kotlin signature, e.g.:
    // mozia.installations.register(appId, deviceToken = token,
    //                              deviceType = DeviceType.ANDROID, pushType = PushProvider.FCM)
  }
}
```

Until the signatures land, use the [REST self-installation](/api/push#device-self-installation)
contract as the source of truth for fields: `device_token` (required),
`device_type: android`, `push_type: fcm`, optional `app_version` / `locale`, and **no
`app_user_id`**.

## No sending from the app

The Android SDK is a **client**. It does not send notifications and does not hold a server
key. Sending is a server operation
([JavaScript server SDK](/push/sdk-javascript#server-providers-and-send) /
[REST send](/api/push#send)).

## Related

- [Device lifecycle](/push/lifecycle) · [Provider setup](/push/providers)
- [REST API reference](/api/push) · [SDK status](/sdks/)
