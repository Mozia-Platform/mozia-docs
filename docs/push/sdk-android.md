# Push — Android SDK

The Android SDK wraps the Mozia installation calls for Kotlin apps and gives you a
lifecycle manager for registering the device's FCM token. It is **client-only**: sending
is a server operation and is not exposed here.

::: warning Push is BETA in Core 1.3.0 — clients register, servers send
Core 1.3.0 ships push as a **Beta** capability: disabled by default, not production-stable,
real-device delivery not independently verified (provider acceptance is not device receipt,
duplicate delivery is possible, no exactly-once). Until an operator enables push per app, the
push endpoints answer `501 PUSH_UNAVAILABLE`. The Android SDK is **published** on Maven Central
as `io.github.mozia-platform:mozia-android:1.2.0` ([SDK status](/sdks/)): **clients register
their own device** with the published `Mozia.installations` methods (app-user session,
`/me/installation`), and may use the optional `MoziaPushTokenManager` to keep the installation
in sync on token refresh. **Sending is server-side only** — it needs a server API key, so the
client `push`/`functions` methods fail locally with `CLIENT_UNSUPPORTED`; send via the
[REST API](/api/push), [CLI](/push/cli) or dashboard.
:::

## Native boundary

The SDK does **not** initialise Firebase, request the notification permission, or edit your
manifest. Your app:

1. Sets up Firebase and requests the `POST_NOTIFICATIONS` permission (Android 13+).
2. Obtains the FCM registration token and handles refresh in
   `FirebaseMessagingService.onNewToken`.
3. Hands the token to the SDK.
4. Displays notifications and handles taps.

Your app's Firebase project must be the **same** one whose service-account credential is
configured as the app's FCM provider
([Provider setup](/push/providers#fcm-http-v1-firebase-service-account)).

## Installation methods

The entry point is `mozia.installations: InstallationsApi`. All methods are `suspend`
functions, require a session, and never send `app_user_id` — ownership comes from the
session.

```kotlin
// Register this device
val installation = mozia.installations.register(
    appId,
    deviceToken = "DEVICE_TOKEN",
    deviceType = "android",   // defaults to "android"
    pushType = "fcm",         // optional
    appVersion = "1.4.0",     // optional
    locale = "en-GB",         // optional
)

// Rotate the token on refresh
mozia.installations.updateToken(appId, "NEW_DEVICE_TOKEN")

// Update metadata only
mozia.installations.updateMetadata(appId, appVersion = "1.5.0", locale = "fr-FR")

// Remove on logout (while the session is still valid)
mozia.installations.remove(appId)
```

| Method | Returns | Calls |
| --- | --- | --- |
| `register(appId, deviceToken, deviceType = "android", pushType?, appVersion?, locale?)` | `MoziaInstallation` | `POST /me/installation` |
| `updateToken(appId, deviceToken)` | `MoziaInstallation` | `PATCH /me/installation` |
| `updateMetadata(appId, deviceType?, pushType?, appVersion?, locale?)` | `MoziaInstallation` | `PATCH /me/installation` |
| `remove(appId)` | `InstallationRemovedResponse` | `DELETE /me/installation` |

### The `MoziaInstallation` model

```kotlin
data class MoziaInstallation(
    val id: Long,
    val appId: Long,
    val deviceTokenSuffix: String?,   // masked (last 6, masked) — never the raw token
    val deviceType: String?,
    val appUserId: Long?,
    val appVersion: String?,
    val locale: String?,
    val pushType: String?,
    val createdAt: String?,
    val updatedAt: String?,
)
```

`deviceTokenSuffix` is masked; the raw token is never returned.

## `MoziaPushTokenManager` {#token-manager}

Drives registration across token refreshes and session changes, exposing a
`StateFlow<State>`:

```kotlin
val manager = MoziaPushTokenManager(
    scope = coroutineScope,
    gateway = MoziaInstallationGateway(
        config = moziaConfig,
        appId = appId,
        deviceType = "android",  // defaults to "android"
        pushType = "fcm",        // defaults to "fcm"
        // appVersion = "1.4.0", // optional
        // locale = "en-GB",     // optional
    ),
    // log = { message -> Log.d("MoziaPush", message) }, // optional
)

// Observe state
manager.state.collect { state ->
    when (state) {
        is MoziaPushTokenManager.State.Inactive -> { /* nothing pending */ }
        is MoziaPushTokenManager.State.Syncing -> { /* attempt in flight */ }
        is MoziaPushTokenManager.State.Registered -> { /* state.installationId, state.deviceTokenSuffix */ }
        is MoziaPushTokenManager.State.Failed -> { /* state.error: MoziaError */ }
    }
}

// Feed it the token and the session as each becomes available (either order)
manager.onTokenRefresh("DEVICE_TOKEN")   // suspend; from onNewToken
manager.onSession("SESSION_TOKEN")       // suspend; when the user signs in
manager.remove()                         // suspend; on logout
manager.close()                          // release resources
```

| `State` | Meaning |
| --- | --- |
| `Inactive` | Nothing pending |
| `Syncing` | A registration attempt is in flight |
| `Registered(installationId, deviceTokenSuffix)` | The current token is registered |
| `Failed(error)` | The last attempt failed; inspect `error: MoziaError` |

Give the manager the token (`onTokenRefresh`) and the session (`onSession`) as each becomes
available, in either order; it registers when both are present and re-registers on a new
token. Call `close()` to release resources when done.

Wire `onTokenRefresh` from your messaging service:

```kotlin
class AppMessagingService : FirebaseMessagingService() {
    override fun onNewToken(token: String) {
        // forward to your MoziaPushTokenManager (e.g. via your app scope)
        appScope.launch { pushTokenManager.onTokenRefresh(token) }
    }
}
```

## Errors

| Code | Status | When |
| --- | --- | --- |
| `UNAUTHENTICATED` | `0` (local) | No session — fails before any request |
| `INVALID_ARGUMENT` | `0` (local) | Empty device token — fails before any request |
| `INSTALLATION_OWNERSHIP_CONFLICT` | `409` | Installation owned by a different app user |
| `INSTALLATION_TOKEN_CONFLICT` | `409` | Token already registered to another device |

Resolve the `409` conflicts as in
[Device lifecycle → conflicts](/push/lifecycle#conflicts): on account switch, remove under
the previous session, then register under the new one.

## No sending from the app

The Android SDK is a **client**. It does not send notifications and does not hold a server
key. Sending is a server operation
([JavaScript server SDK](/push/sdk-javascript#server-providers-and-send) /
[REST send](/api/push#send)).

## Related

- [Device lifecycle](/push/lifecycle) · [Provider setup](/push/providers)
- [REST API reference](/api/push) · [SDK status](/sdks/)
