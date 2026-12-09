# Push — Flutter SDK

`mozia_flutter` provides the client installation methods and a token manager for the
Flutter lifecycle. It is **client-only**: sending is a server operation and is not exposed
here.

::: warning Push is BETA in Core 1.3.0 — clients register, servers send
Core 1.3.0 ships push as a **Beta** capability: disabled by default, not production-stable,
real-device delivery not independently verified (provider acceptance is not device receipt,
duplicate delivery is possible, no exactly-once). Until an operator enables push per app, the
push endpoints answer `501 PUSH_UNAVAILABLE`. `mozia_flutter` 1.2.1 is **published on pub.dev**
([SDK status](/sdks/)): **clients register their own device** with the published
`Mozia.installations` methods (app-user session, `/me/installation`), and may use the optional
`MoziaPushTokenManager` to keep the installation in sync on token refresh. **Sending is
server-side only** — it needs a server API key, so the client `push`/`functions` methods fail
locally with `CLIENT_UNSUPPORTED`; send via the [REST API](/api/push), [CLI](/push/cli) or dashboard.
:::

## Installation methods

These require a session, and never send `app_user_id` — ownership is the session's user.

```dart
await mozia.installations.register(
  appId,
  deviceToken: 'DEVICE_TOKEN',
  deviceType: MoziaDeviceType.ios,      // .ios | .android | .web | .desktop
  pushType: MoziaPushProvider.apns,     // optional: .fcm | .apns
  appVersion: '1.4.0',                  // optional
  locale: 'en-GB',                      // optional
);

await mozia.installations.updateToken(appId, 'NEW_DEVICE_TOKEN');

await mozia.installations.updateMetadata(
  appId,
  deviceType: MoziaDeviceType.ios,
  pushType: MoziaPushProvider.apns,
  appVersion: '1.5.0',
  locale: 'fr-FR',
);

await mozia.installations.remove(appId); // on logout, while the session is valid
```

Without a session, these fail **locally** with an `UNAUTHENTICATED` error — no request is
sent. `push.send` / `push.register` stay `CLIENT_UNSUPPORTED` on a client.

## Models and enums

| Type | Notes |
| --- | --- |
| `PushInstallation` | The installation record; `deviceTokenSuffix` is masked (last 6, masked) |
| `MoziaDeviceType` | `ios`, `android`, `web`, `desktop` |
| `MoziaPushProvider` | `fcm`, `apns` |

No model exposes a full device token; responses carry only the masked suffix.

## `MoziaPushTokenManager` {#token-manager}

Manages registration across token refreshes and session changes, exposing a **states
stream**:

```dart
final manager = MoziaPushTokenManager(
  appId: appId,
  deviceType: MoziaDeviceType.android,
  pushType: MoziaPushProvider.fcm, // optional
);

manager.setClient(mozia.withSession(sessionToken)); // authenticated client
manager.setToken(deviceToken);                      // provide / update the token

manager.states.listen((status) {
  // MoziaPushRegistrationStatus: idle | registering | registered | failed
});

await manager.whenIdle(); // await the pending (re)registration
manager.retry();          // after a transient failure or a new session
manager.remove();         // on logout
manager.dispose();        // release the stream when done
```

| Status | Meaning |
| --- | --- |
| `idle` | nothing pending |
| `registering` | a registration attempt is in flight |
| `registered` | the current token is registered |
| `failed` | the last attempt failed (inspect the error) |

Give the manager the token and the client as each becomes available, in either order; it
registers when both are present and re-registers on a new token. Always `dispose()` to
release the stream.

## Handling conflicts

A `409` ownership or token conflict surfaces as a `failed` status with the error. Resolve
as in [Device lifecycle → conflicts](/push/lifecycle#conflicts), then `retry()`.

## Related

- [JavaScript push](/push/sdk-javascript) · [Device lifecycle](/push/lifecycle)
- [REST API reference](/api/push) · [Security](/push/security)
