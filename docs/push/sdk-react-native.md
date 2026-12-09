# Push — React Native SDK

`@mozia/react-native` inherits the client installation methods from `@mozia/js` and adds a
hook and a token manager for the React Native lifecycle. It is **client-only**:
`MoziaServer` is **not** re-exported, so you cannot (and must not) send from the app.

::: warning Push is BETA in Core 1.3.0 — clients register, servers send
Core 1.3.0 ships push as a **Beta** capability: disabled by default, not production-stable,
real-device delivery not independently verified (provider acceptance is not device receipt,
duplicate delivery is possible, no exactly-once). Until an operator enables push per app, the
push endpoints answer `501 PUSH_UNAVAILABLE`. The published `@mozia/react-native` 0.4.0 wraps
`@mozia/js`, so **clients register their own device** with the published `installations.*`
methods (app-user session, `/me/installation`). **Sending is server-side only** — it needs a
server API key, so the client `push`/`functions` methods fail locally with `CLIENT_UNSUPPORTED`;
send from your server or via the [REST API](/api/push), [CLI](/push/cli) or dashboard.
:::

::: tip Install order
`@mozia/react-native` 0.4.0 depends on `@mozia/js` ^0.5.0. Install both at their current
published versions ([SDK status](/sdks/)).
:::

## Installation methods

Inherited from `@mozia/js`, these require a session (`mozia.withSession(token)`), and never
send `app_user_id`:

```ts
await mozia.installations.register(appId, {
  deviceToken, deviceType: 'android', pushType: 'fcm', appVersion: '1.4.0', locale: 'en-GB',
});
await mozia.installations.updateToken(appId, newToken);
await mozia.installations.updateMetadata(appId, { appVersion: '1.5.0' });
await mozia.installations.remove(appId); // on logout
```

Without a session, these fail locally with `MoziaError` status `0`, code
`UNAUTHENTICATED` — no request is sent. `push.send` / `push.register` stay
`CLIENT_UNSUPPORTED`.

## `usePushToken` hook

Drives registration from your device token and keeps it in sync:

```tsx
import { usePushToken } from '@mozia/react-native';

function PushRegistrar({ deviceToken }: { deviceToken: string | null }) {
  const { registered, error, remove, retry } = usePushToken(deviceToken, {
    appId,
    deviceType: 'android',   // 'ios' | 'android' | 'web' | 'desktop'
    pushType: 'fcm',         // optional
    appVersion: '1.4.0',     // optional
    locale: 'en-GB',         // optional
    onRegistered: () => {/* registered */},
    onError: (e) => {/* e.code, e.status */},
  });

  // call remove() on logout; retry() after resolving a conflict or signing in
  return null;
}
```

| Returned | Use |
| --- | --- |
| `registered` | whether the current token is registered |
| `error` | the last `MoziaError`, if any (e.g. `UNAUTHENTICATED`, a `409` conflict) |
| `remove` | remove the installation (logout) |
| `retry` | retry registration (after a session appears or a conflict is resolved) |

Pass a new `deviceToken` when the platform refreshes it; the hook re-registers.

## `MoziaPushTokenManager` {#token-manager}

For non-React code (app bootstrap, background handlers), use the imperative manager —
`MoziaPushTokenManager` or the factory `createPushTokenManager`:

```ts
import { createPushTokenManager } from '@mozia/react-native';

const manager = createPushTokenManager({
  appId,
  deviceType: 'android',
  pushType: 'fcm', // optional
});

manager.setClient(mozia.withSession(sessionToken)); // provide an authenticated client
manager.setToken(deviceToken);                      // provide / update the token
await manager.whenIdle();                           // await the pending (re)registration

manager.retry();   // after a transient failure or new session
manager.remove();  // on logout
```

The manager absorbs the common race where a token callback arrives before a session is
available: give it the token and the client as each becomes available, in either order,
and it registers when both are present. `whenIdle()` resolves once no registration work is
pending.

## Handling conflicts

A `409 INSTALLATION_OWNERSHIP_CONFLICT` or `INSTALLATION_TOKEN_CONFLICT` surfaces through
`error` (hook) or the manager's failure state. Resolve as in
[Device lifecycle → conflicts](/push/lifecycle#conflicts): remove under the previous
session on account switch, then `retry()`.

## Related

- [JavaScript push](/push/sdk-javascript) · [Device lifecycle](/push/lifecycle)
- [REST API reference](/api/push) · [Security](/push/security)
