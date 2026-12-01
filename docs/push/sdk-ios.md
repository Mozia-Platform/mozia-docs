# Push — iOS SDK

The iOS SDK wraps APNs registration and the Mozia installation calls for Swift apps. This
page explains the lifecycle and the native responsibilities; the **exact Swift method
names and signatures are pending** and will be filled in from the iOS SDK itself.

::: danger Upcoming — not in the released packages
This describes the **candidate** iOS SDK for the unreleased Core 1.3.0. The iOS SDK has
**no release tag**, so Swift Package Manager cannot resolve a version yet
([SDK status](/sdks/)). Against a released Core, no notification is sent.
:::

::: warning Signatures pending
The concrete Swift API (type names, method signatures, async vs. completion-handler form)
is not finalised in this document. Do not treat the snippets below as literal API — they
show the **shape** of the flow. The exact signatures will replace the placeholders here.
:::

## What the app must do

Core stores and targets installations; it does not obtain tokens or show notifications.
Your iOS app is responsible for:

1. **Requesting authorization** with `UNUserNotificationCenter` (alerts, badges, sounds).
2. **Registering for remote notifications** (`registerForRemoteNotifications()`), and
   receiving the **APNs device token** in
   `application(_:didRegisterForRemoteNotificationsWithDeviceToken:)`.
3. **Handing that token to the Mozia SDK** to register the installation (with a valid
   session), using `deviceType: ios` and `pushType: apns`.
4. **Forwarding token changes** — APNs can reissue a token — by updating the installation.
5. **Removing the installation on logout**, while the session is still valid.
6. **Rendering notifications** and handling taps via
   `UNUserNotificationCenterDelegate`.

## Flow (shape — signatures pending)

<!-- PENDING: exact Swift API from IosAgent — replace the placeholder names/signatures below -->

```swift
// PLACEHOLDER — not the final API. Awaiting exact signatures from the iOS SDK.
// 1. Obtain the APNs token in the AppDelegate:
func application(_ application: UIApplication,
                 didRegisterForRemoteNotificationsWithDeviceToken deviceToken: Data) {
  let token = deviceToken.map { String(format: "%02x", $0) }.joined()

  // 2. Register the installation with Mozia (requires a session).
  //    PENDING exact Swift signature, e.g.:
  //    mozia.installations.register(appId: appId, deviceToken: token,
  //                                 deviceType: .ios, pushType: .apns)
}
```

Until the signatures land, use the [REST self-installation](/api/push#device-self-installation)
contract as the source of truth for fields: `device_token` (required), `device_type: ios`,
`push_type: apns`, optional `app_version` / `locale`, and **no `app_user_id`**.

## Sandbox vs. production

Debug builds from Xcode produce **sandbox** APNs tokens; App Store / TestFlight builds
produce **production** tokens. The provider configuration's `environment` must match the
build whose tokens you register ([Provider setup](/push/providers#sandbox-vs-production)).

## No sending from the app

The iOS SDK is a **client**. It does not send notifications and does not hold a server key.
Sending is a server operation ([JavaScript server SDK](/push/sdk-javascript#server-providers-and-send)
/ [REST send](/api/push#send)).

## Related

- [Device lifecycle](/push/lifecycle) · [Provider setup](/push/providers)
- [REST API reference](/api/push) · [SDK status](/sdks/)
