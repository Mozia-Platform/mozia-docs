# Device lifecycle

A device becomes a push target by **registering itself** — with its app key and its
app-user **session token**, against `/api/apps/{app}/me/installation`. No server key is
involved. This page covers the full lifecycle: registration, token refresh, metadata,
removal, logout, session revocation, account switching, multiple devices, and the
conflicts you must handle — and why a push token is **not** proof of who owns a device.

::: warning Push is BETA in Core 1.3.0 — disabled by default
Device installation is available across releases, but **sending** is a **Beta** capability
**released in Core 1.3.0** and **disabled by default**. In Core 1.2.0 and earlier,
installation records are stored but no notification is ever sent from them. Even in 1.3.0,
real-device delivery is not independently verified and push is not production-stable.
:::

## Self-registration (authenticated)

Registration requires an active app-user session. The device sends its push token; Core
derives the owner from the session.

::: tip A session installation is recorded at sign-in
`auth.login` and `auth.signup` already record a **session installation** for the device —
its name, `push_type`, `app_version` and `locale`, but **no real device token** — before you
call `register`. That row identifies the session's device; `installations.register` below adds
the real FCM/APNs token so the device can actually receive notifications.
:::

```bash
curl -s -X POST http://127.0.0.1:8080/api/apps/1/me/installation \
  -H "X-Mozia-App-Key: PUBLIC_KEY" \
  -H "X-Mozia-Session-Token: SESSION_TOKEN" \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"device_token":"DEVICE_TOKEN","device_type":"ios","push_type":"apns",
       "app_version":"1.4.0","locale":"en-GB"}'
```

- **`device_token`** is required; `device_type` is one of `ios`, `android`, `web`,
  `desktop`.
- **No `app_user_id`.** The body cannot set the owner. Whoever the session belongs to owns
  the installation. A client that tries to send `app_user_id` is ignored on that field.
- Without a session, Core answers `401 UNAUTHENTICATED`. The SDKs fail this **locally**,
  before any request, with code `UNAUTHENTICATED` (see the per-SDK guides).

## Token refresh

Push tokens change — the OS reissues them, the app reinstalls, data is cleared. When the
platform hands your app a new token, update the installation with `PATCH`:

```bash
curl -s -X PATCH http://127.0.0.1:8080/api/apps/1/me/installation \
  -H "X-Mozia-App-Key: PUBLIC_KEY" -H "X-Mozia-Session-Token: SESSION_TOKEN" \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"device_token":"NEW_DEVICE_TOKEN"}'
```

Refresh promptly: an old token will eventually be rejected by the provider, and deliveries
to it end in `failed`. Treat the platform's token-refresh callback as the trigger to call
the SDK's update method.

## Metadata updates

The same `PATCH` updates `device_type`, `push_type`, `app_version` and `locale` — for
example to keep `app_version` and `locale` current so you can target or localise later.

## Removal and logout

On **logout**, delete the installation so the signed-out user's device stops receiving
their notifications:

```bash
curl -s -X DELETE http://127.0.0.1:8080/api/apps/1/me/installation \
  -H "X-Mozia-App-Key: PUBLIC_KEY" -H "X-Mozia-Session-Token: SESSION_TOKEN" \
  -H 'Accept: application/json'
```

Removal needs the session, so do it **before** you discard the session token on logout.
If the app has already cleared the session, it can no longer remove the installation
itself — see session revocation below.

## Session revocation

If a session is revoked server-side (password change, admin action, expiry), subsequent
installation calls with that token answer `401 UNAUTHENTICATED`. A device holding only a
revoked session cannot update or remove its installation. Plan for this:

- Remove the installation **as part of** an explicit logout, while the session is still
  valid.
- A stale installation whose owner's session is gone still exists until it is removed or
  its token starts failing at the provider; deliveries to a dead token end in `failed`.
- Server-side, a privileged caller can remove an installation via
  `DELETE /api/apps/{app}/installations/{installation}`
  ([privileged installations](/api/push#privileged-device-installations)).

## Account switching

When a different user signs in on the same device:

1. While the first user's session is still valid, **remove** their installation (logout).
2. After the second user signs in, **register** the installation again with the new
   session.

This re-points the device's token to the new owner. If you skip the removal and simply
register under the new session with the **same** token, you will hit an ownership or token
conflict (below), which is the signal to re-point rather than duplicate.

## Multiple devices

A user may own many installations — phone, tablet, web. Each device registers its own
token and gets its own installation record. Targeting a user (`app_user_ids`) fans out to
**all** of their installations. There is no limit implied here beyond what your deployment
and providers allow.

## Conflicts

Two conflicts are first-class, both `409`:

| Code | Meaning | What the client should do |
| --- | --- | --- |
| `INSTALLATION_OWNERSHIP_CONFLICT` | The installation is owned by a different app user | Remove it under the previous owner's session (logout), then register under the current one — this is account switching |
| `INSTALLATION_TOKEN_CONFLICT` | That device token is already registered to another device record | Re-point: update rather than create; if the token genuinely moved devices, remove the stale record first |

Handle both explicitly. They are not errors to retry blindly — retrying the same create
will keep conflicting. The SDK guides show how each SDK surfaces these.

## Delayed callbacks

Platform token callbacks can arrive late, out of order, or after the user has already
signed out. Make your registration idempotent in effect:

- Keep the **latest** token; a `PATCH` with an older token should not overwrite a newer
  one you already sent — prefer the most recent token your app holds.
- If a token callback fires while no session is available, defer registration until the
  user is authenticated again rather than calling without a session (which fails
  `UNAUTHENTICATED`).
- The React Native and Flutter token managers (see their SDK guides) exist precisely to
  absorb this: they hold the token and (re)register when a client/session becomes
  available.

## Native app responsibilities

Core stores and targets installations; it does **not** obtain tokens or display
notifications. Your native app must:

- Request notification permission from the user (iOS / Android 13+).
- Obtain the push token from the platform (APNs / FCM) and hand it to the SDK.
- Listen for token refresh and forward the new token.
- Render incoming notifications and handle taps.
- Remove the installation on logout.

The Mozia SDKs cover the registration/update/removal calls; the platform-specific token
acquisition and display are your app's job (and the iOS/Android SDKs wrap the platform
pieces — see their guides).

## Why a push token is not proof of ownership {#not-proof}

A device token identifies a **delivery channel**, not a person. It is not a credential and
proves nothing about identity:

- Tokens are **not secret** in the way a password or session is — they are issued by the
  OS to route notifications, can be rotated by the platform at any time, and can be reused
  or reassigned across installs.
- A token can move between users (a shared or resold device) or be captured in logs if an
  app is careless.
- Because of this, Mozia derives the **owner from the authenticated session**, never from
  the token or a body field. Registration requires a valid session; the token is just the
  address to deliver to.
- Responses mask the token (`device_token_suffix`, last 6 characters) so that reading an
  installation record never discloses a usable token
  ([token privacy](/push/security#token-privacy)).

So: possessing or seeing a token does not let anyone claim an account, and seeing an
installation record does not identify the person — ownership lives with the session that
registered it.

## Related

- [REST — self-installation](/api/push#device-self-installation)
- SDK token managers: [React Native](/push/sdk-react-native#token-manager) ·
  [Flutter](/push/sdk-flutter#token-manager)
- [Security](/push/security) — session-scoped ownership, logout, account switching
