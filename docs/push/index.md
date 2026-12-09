# Push notifications

Mozia's push notifications let a server-side caller send a notification to the devices
registered against an app, through the app owner's own Firebase (FCM HTTP v1) and Apple
(APNs) credentials.

::: warning Push is BETA in Core 1.3.0 — disabled by default, not production-stable
Push notifications are **released in Core 1.3.0** but are **Beta / experimental** and
**disabled by default**. With no provider configured, `POST /api/apps/{app}/push/send`
answers `501 PUSH_UNAVAILABLE` and nothing is queued; device-installation records are still
stored either way. **Real-device FCM/APNs delivery has not been independently verified:**
`provider_accepted` means the provider accepted the request, not that the device received
the notification. Core has no device-delivery telemetry, **duplicate delivery is possible**,
and there is **no exactly-once guarantee**. Do not treat push as production-stable in this
release.
:::

## What this is, by release

The table below is the honest status. Read it before you build anything.

| Capability | Core ≤ 1.2.0 | Core 1.3.0 (Beta, disabled by default) |
| --- | --- | --- |
| Register a device installation | ✅ Stored (self-install with a session, or server key) | ✅ Same, plus it can become a push target |
| Configure an FCM / APNs provider per app | — | ✅ `push/providers` (server key or dashboard) |
| Send a notification | ❌ `501 PUSH_UNAVAILABLE` | ✅ `push/send` with an enabled, configured provider (Beta) |
| Schedule a notification | ❌ | ✅ `scheduled_at` on `push/send` (Beta) |
| Delivery history, cancel, retry | ❌ | ✅ `push/notifications*` (Beta) |
| Dashboard Push tabs | ❌ | ✅ Overview, Providers, Device installations, Compose, Scheduled, Delivery history |

Anything not in that table — Webhooks, Lifecycle Hooks, Cloud Functions — is **not**
part of push and is not operational. Cloud Code still answers `503 CLOUD_CODE_DISABLED`
([Supported features](/guide/features)).

## The shape of it

Push has two sides, split along the same client/server key boundary as the rest of Mozia
([API headers](/api/#headers)):

- **Devices register themselves** with their app key and their app-user **session token**,
  against `/api/apps/{app}/me/installation`. No server key is involved, and the body never
  carries an `app_user_id` — the owner is the session's user.
  See [Device lifecycle](/push/lifecycle).
- **Servers configure providers and send**, with a server key (`X-Mozia-Api-Key`) or a
  dashboard session, against `/api/apps/{app}/push/providers` and
  `/api/apps/{app}/push/send`. A server key must never ship in a mobile or browser app.
  See [Provider setup](/push/providers) and the [REST API reference](/api/push).

```mermaid
flowchart LR
  subgraph Client [Device · app key + session]
    A[Register installation] -->|POST /me/installation| C
  end
  subgraph Server [Server · server key]
    B[Configure provider] -->|POST /push/providers| C
    D[Send] -->|POST /push/send| C
  end
  C[(Mozia Core)] -->|FCM HTTP v1| F[Firebase]
  C -->|APNs| G[Apple]
  F --> H[Android / Web devices]
  G --> I[Apple devices]
```

## Bring your own credentials (BYOC), per app

Mozia does not relay push through a shared Mozia service. Each app configures its **own**
Firebase project and Apple key, stored per app and used only for that app's sends. There
is no Mozia-operated sender, no shared sender id, and no cross-app delivery. This keeps
delivery under the owner's own Apple/Google accounts and quotas.

- **FCM HTTP v1** — a Firebase service-account credential (project id, client email,
  private key). The legacy FCM server-key API is not used.
- **APNs** — a token-based auth key (`.p8`), with its team id, key id and bundle id
  (topic), in either the sandbox or production environment.

Full setup, validation, enable/disable and rotation: [Provider setup](/push/providers).

## Provider availability

A send targets devices, and Core picks a provider per device from the app's **enabled,
configured** providers that match the device. If an app has no enabled, configured
provider for the targeted devices, the send answers `501 PUSH_UNAVAILABLE` — the same code
Core ≤ 1.2.0 returns for every send, and the default in 1.3.0 until a provider is enabled. A provider that is stored but **disabled**, or
stored without valid credentials, does not count as available.

## What "delivered" does and does not mean

Core reports **provider-side** outcomes, not device delivery. The furthest Core can
honestly report is `provider_accepted`: Firebase or Apple accepted the message for that
device token. That is **not** proof the notification reached or was shown on the device —
Core has no device-delivery telemetry.

::: warning No end-to-end delivery guarantee
Core does **not** promise exactly-once, at-most-once or guaranteed delivery end to end.
An ambiguous transport result is retried within bounds, so **duplicate delivery is
possible**. Design your payloads to be safe if a device receives a notification more than
once, or none at all. The delivery statuses are listed in the
[REST API reference](/api/push#delivery-statuses).
:::

## Worker requirements

Push is asynchronous. A send is persisted and dispatched to Mozia's queue; **persistent
queue workers** must be running to process it, and the scheduler must run for
`scheduled_at` sends. On infrastructure where a long-running worker cannot stay up (some
shared hosting), push cannot be processed. See the
[Operational guide](/push/operations) for queue, worker and scheduler requirements, and
[Compatibility](/guide/compatibility) for supported databases.

## Scope: OSS now vs. future

- **Open-source Mozia Core (this software).** BYOC push to FCM HTTP v1 and APNs, per-app
  providers, self-registration, send/schedule/history/cancel/retry, and the dashboard
  Push tabs — as documented here, released in Core 1.3.0 as a **Beta** capability
  (disabled by default; not production-stable).
- **Planned future OSS.** Richer targeting, per-channel topics and additional delivery
  telemetry are directions, not commitments; nothing here should be read as a dated
  promise.
- **Planned future Mozia Cloud.** There is no hosted Mozia service today. A managed
  offering is planned, with no dates and no pricing. Push in open-source Core never routes
  through a Mozia-operated sender; it always uses your own FCM/APNs credentials.

## Where to go next

- [Provider setup](/push/providers) — Firebase and Apple credentials, validation, rotation
- [Device lifecycle](/push/lifecycle) — registration, token refresh, logout, ownership
- [REST API reference](/api/push) — exact paths, fields, status and error codes
- SDK guides: [JavaScript](/push/sdk-javascript) · [React Native](/push/sdk-react-native)
  · [Flutter](/push/sdk-flutter) · [iOS](/push/sdk-ios) · [Android](/push/sdk-android)
- [CLI](/push/cli) · [Dashboard](/push/dashboard) · [Operations](/push/operations)
  · [Security](/push/security)
