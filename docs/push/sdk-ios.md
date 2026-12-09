# Push — iOS SDK

The iOS SDK wraps the Mozia installation calls for Swift apps and gives you an actor that
registers the device's APNs (or FCM) token across the app lifecycle. It is **client-only**:
sending is a server operation and is not exposed here.

::: warning Push is BETA in Core 1.3.0 — clients register, servers send
Core 1.3.0 ships push as a **Beta** capability: disabled by default, not production-stable,
real-device delivery not independently verified (provider acceptance is not device receipt,
duplicate delivery is possible, no exactly-once). Until an operator enables push per app, the
push endpoints answer `501 PUSH_UNAVAILABLE`. The iOS SDK is **published** — tagged `1.2.0`
([SDK status](/sdks/)): **clients register their own device** with the published
`Mozia.installations` methods (app-user session, `/me/installation`), and may use the optional
`MoziaPushTokenManager` to keep the installation in sync on token refresh. **Sending is
server-side only** — it needs a server API key, so the client `push`/`functions` methods fail
locally with `CLIENT_UNSUPPORTED`; send via the [REST API](/api/push), [CLI](/push/cli) or dashboard.
:::

## Native boundary

The SDK does **not** call `registerForRemoteNotifications()`, request notification
permissions, or edit your entitlements. Your app:

1. Requests authorization with `UNUserNotificationCenter` and registers for remote
   notifications.
2. Receives the **APNs device token** in
   `application(_:didRegisterForRemoteNotificationsWithDeviceToken:)` and converts it to a
   lowercase hex string.
3. Hands that token to the SDK with `pushType: .apns`. (If you deliver to Apple devices
   through Firebase instead, hand the **FCM registration token** with `pushType: .fcm`.)
4. Renders notifications and handles taps via `UNUserNotificationCenterDelegate`.

::: warning Do not cross token types
An **APNs device token** (hex, from `didRegister...DeviceToken`) and an **FCM registration
token** are different values. Register the one that matches the `pushType` you pass; never
send an APNs token as `fcm` or vice versa.
:::

## Installation methods

The entry point is `mozia.installations: InstallationsAPI`. All methods are
`async throws`, require a session, and never send `app_user_id`.

```swift
// Obtain the APNs token in your AppDelegate, then register:
func application(_ application: UIApplication,
                 didRegisterForRemoteNotificationsWithDeviceToken deviceToken: Data) {
    let token = deviceToken.map { String(format: "%02x", $0) }.joined()
    Task {
        let installation = try await mozia.installations.register(
            appId,
            deviceToken: token,
            deviceType: .ios,     // defaults to .ios
            pushType: .apns,      // optional
            appVersion: "1.4.0",  // optional
            locale: "en-GB"       // optional
        )
        _ = installation
    }
}

// Rotate the token on refresh
try await mozia.installations.updateToken(appId, "NEW_DEVICE_TOKEN")

// Update metadata (and/or the token)
try await mozia.installations.updateMetadata(appId, appVersion: "1.5.0", locale: "fr-FR")

// Remove on logout (while the session is still valid)
try await mozia.installations.remove(appId)
```

| Method | Returns | Calls |
| --- | --- | --- |
| `register(appId, deviceToken, deviceType: MoziaDeviceType = .ios, pushType: MoziaPushType? = nil, appVersion: String? = nil, locale: String? = nil)` | `MoziaInstallation` | `POST /me/installation` |
| `updateToken(appId, deviceToken)` | `MoziaInstallation` | `PATCH /me/installation` |
| `updateMetadata(appId, deviceToken: String? = nil, deviceType: MoziaDeviceType? = nil, pushType: MoziaPushType? = nil, appVersion: String? = nil, locale: String? = nil)` | `MoziaInstallation` | `PATCH /me/installation` |
| `remove(appId)` *(`@discardableResult`)* | `InstallationRemovalResponse` | `DELETE /me/installation` |

### Enums and model

```swift
enum MoziaDeviceType { case ios, android, web, desktop }
enum MoziaPushType { case fcm, apns }

struct MoziaInstallation {
    let id: Int
    let appId: Int
    let deviceTokenSuffix: String?   // masked (last 6, masked) — never the raw token
    let deviceType: String?
    let appUserId: Int?
    let appVersion: String?
    let locale: String?
    let pushType: String?
    let createdAt: String?
    let updatedAt: String?
}
```

`deviceTokenSuffix` is masked; the raw token is never returned.

## `MoziaPushTokenManager` {#token-manager}

A `public actor` that registers and re-registers across login, token refresh, account
switch and logout, exposing an `AsyncStream` of states:

```swift
let manager = MoziaPushTokenManager(
    appId: appId,
    api: { await moziaInstallationsAPIOrNil() },   // @Sendable () async -> InstallationsAPI?
    token: { try await currentDeviceToken() },     // @Sendable () async throws -> String?
    deviceType: .ios,
    pushType: .apns,        // optional
    appVersion: "1.4.0",    // optional
    locale: "en-GB"         // optional
)

// Observe state
Task {
    for await state in manager.states() {
        switch state {
        case .idle: break
        case .syncing: break
        case .registered(let suffix): _ = suffix
        case .removed: break
        case .failed(let code, let message): _ = (code, message)
        }
    }
}

// Drive it from app lifecycle events
await manager.onLogin()          // a session became available
await manager.onTokenRefresh()   // the platform reissued the token
await manager.onAccountSwitch()  // a different user signed in
await manager.onLogout()         // remove the installation

let state = await manager.currentState
```

| `MoziaPushSyncState` | Meaning |
| --- | --- |
| `idle` | Nothing pending |
| `syncing` | A registration attempt is in flight |
| `registered(suffix)` | The current token is registered |
| `removed` | The installation was removed (logout) |
| `failed(code, message)` | The last attempt failed |

The manager pulls the API and token through the closures you provide, so it can register
whenever both a session and a token are available, in any order.

## Sandbox vs. production

Debug builds from Xcode produce **sandbox** APNs tokens; App Store / TestFlight builds
produce **production** tokens. The provider configuration's `environment` must match the
build whose tokens you register ([Provider setup](/push/providers#sandbox-vs-production)).

## Errors

| Code | Status | When |
| --- | --- | --- |
| `MoziaError.unauthenticated` | `0` (local) | No session — fails before any request |
| `MoziaError.invalidArgument` | `0` (local) | Empty device token — fails before any request |
| `INSTALLATION_OWNERSHIP_CONFLICT` | `409` | Installation owned by a different app user |
| `INSTALLATION_TOKEN_CONFLICT` | `409` | Token already registered to another device |

Resolve the `409` conflicts as in
[Device lifecycle → conflicts](/push/lifecycle#conflicts).

## No sending from the app

The iOS SDK is a **client**. It does not send notifications and does not hold a server key.
Sending is a server operation
([JavaScript server SDK](/push/sdk-javascript#server-providers-and-send) /
[REST send](/api/push#send)).

## Related

- [Device lifecycle](/push/lifecycle) · [Provider setup](/push/providers)
- [REST API reference](/api/push) · [SDK status](/sdks/)
