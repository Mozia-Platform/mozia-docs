# API — Push notifications

::: warning Push is BETA in Core 1.3.0 — disabled by default
These endpoints are **released in Core 1.3.0** but push is **Beta / experimental** and
**disabled by default**. Until an app has an enabled, configured provider,
`POST /api/apps/{app}/push/send` answers `501 PUSH_UNAVAILABLE` and nothing is delivered;
the installation routes store device records either way. Real-device delivery is not
independently verified: `provider_accepted` is a provider acknowledgement, not device
receipt, duplicate delivery is possible, and there is no exactly-once guarantee. Every path,
field and code below is drawn from the Core 1.3.0 route table.
:::

Push has two credential groups, matching the rest of the API ([headers](/api/#headers)):

| Group | Routes | Credential |
| --- | --- | --- |
| **Self-install** (mobile / browser) | `…/me/installation` | `X-Mozia-App-Key` **plus** `X-Mozia-Session-Token` |
| **Privileged** (server / dashboard) | `…/installations`, `…/push/providers`, `…/push/send`, `…/push/notifications` | `X-Mozia-Api-Key` (server key) **or** a signed-in dashboard session |

An app key never reaches the privileged routes: a request carrying only
`X-Mozia-App-Key` there answers `401 UNAUTHENTICATED`. A server key must never ship in a
client app ([Security](/push/security)).

## Device self-installation {#device-self-installation}

The device registers itself with its own session. The owner is the session's app user —
**the body never carries `app_user_id`**.

| Method | Path |
| --- | --- |
| `POST` | `/api/apps/{app}/me/installation` |
| `PATCH` | `/api/apps/{app}/me/installation` |
| `DELETE` | `/api/apps/{app}/me/installation` |

### Register (POST)

```bash
curl -s -X POST http://127.0.0.1:8080/api/apps/1/me/installation \
  -H "X-Mozia-App-Key: PUBLIC_KEY" \
  -H "X-Mozia-Session-Token: SESSION_TOKEN" \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"device_token":"fcm-or-apns-device-token",
       "device_type":"android","push_type":"fcm",
       "app_version":"1.4.0","locale":"en-GB"}'
```

| Field | Required | Notes |
| --- | --- | --- |
| `device_token` | yes | The FCM registration token or APNs device token |
| `device_type` | yes | One of `ios`, `android`, `web`, `desktop` |
| `push_type` | no | One of `fcm`, `apns` |
| `app_version` | no | Free-form app version string |
| `locale` | no | e.g. `en-GB` |
| `app_user_id` | — | **Not accepted.** Ownership comes from the session, never the body |

### Response (masked)

The token is never echoed back in full. Responses carry only a masked suffix:

```json
{ "success": true, "data": {
  "id": 42,
  "app_id": 1,
  "device_token_suffix": "••••123456",
  "device_type": "android",
  "app_user_id": 7,
  "app_version": "1.4.0",
  "locale": "en-GB",
  "push_type": "fcm",
  "created_at": "2026-12-01T10:00:00Z",
  "updated_at": "2026-12-01T10:00:00Z"
} }
```

`device_token_suffix` exposes only the last 6 characters, masked. No other field reveals
the full token, and no endpoint returns another user's token
([token privacy](/push/security#token-privacy)).

### Update (PATCH)

Send the new `device_token` to rotate it, and/or any of `device_type`, `push_type`,
`app_version`, `locale` to update metadata. Same masked response.

### Remove (DELETE)

Deletes the caller's installation. Use it on logout. Returns success with no body payload
of note.

### Self-install status and error codes

| Status | Code | When |
| --- | --- | --- |
| `401` | `UNAUTHENTICATED` | No session token (or the session is invalid / revoked) |
| `403` | — | The session may not act on this installation |
| `409` | `INSTALLATION_OWNERSHIP_CONFLICT` | The installation is owned by a different app user |
| `409` | `INSTALLATION_TOKEN_CONFLICT` | That device token is already registered to another device |

See [Device lifecycle](/push/lifecycle) for how a client should resolve each conflict.

## Privileged device installations {#privileged-device-installations}

Server-key or dashboard callers list and manage installation records. These are **not**
the self-install routes — the device registers itself via `…/me/installation` above.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/apps/{app}/installations` | List the app's installations (masked tokens) |
| `POST` | `/api/apps/{app}/installations` | Create / upsert an installation record |
| `DELETE` | `/api/apps/{app}/installations/{installation}` | Remove one |

Tokens remain masked in every response. A push token in this list is **not** proof of who
owns the device; see [why a token is not proof of ownership](/push/lifecycle#not-proof).

## Providers {#providers}

Configure the app's own FCM / APNs credentials. Server key or dashboard session only.
**Credentials are write-only**: they are accepted on write and never returned.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/apps/{app}/push/providers` | List configured providers (safe fields only) |
| `POST` | `/api/apps/{app}/push/providers` | Create / store a provider configuration |
| `PUT` | `/api/apps/{app}/push/providers/{config}` | Enable or disable a provider |
| `POST` | `/api/apps/{app}/push/providers/{config}/validate` | Validate the stored credentials |
| `DELETE` | `/api/apps/{app}/push/providers/{config}` | Remove a provider configuration |

### Store a provider (POST)

```bash
# FCM HTTP v1
curl -s -X POST http://127.0.0.1:8080/api/apps/1/push/providers \
  -H "X-Mozia-Api-Key: SERVER_KEY" \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"provider":"fcm","environment":"production","enabled":true,
       "metadata":{"project_id":"your-firebase-project"},
       "credentials":{"client_email":"svc@your-firebase-project.iam.gserviceaccount.com",
                      "private_key":"<the PEM private key, newline-escaped>"}}'
```

```bash
# APNs (token-based .p8 auth key)
curl -s -X POST http://127.0.0.1:8080/api/apps/1/push/providers \
  -H "X-Mozia-Api-Key: SERVER_KEY" \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"provider":"apns","environment":"sandbox","enabled":true,
       "metadata":{"team_id":"TEAMID1234","key_id":"KEYID56789","bundle_id":"com.example.app"},
       "credentials":{"p8_key":"<the PEM private key, newline-escaped>"}}'
```

| Field | Required | Notes |
| --- | --- | --- |
| `provider` | yes | `fcm` or `apns` |
| `environment` | no | `sandbox` or `production` |
| `enabled` | no | Whether this provider is active |
| `metadata` | yes | Non-secret settings; see per-provider fields below |
| `credentials` | yes | **Write-only**; never returned |

| Provider | `metadata` | `credentials` (write-only) |
| --- | --- | --- |
| `fcm` | `project_id` | `client_email`, `private_key` |
| `apns` | `team_id`, `key_id`, `bundle_id` | `p8_key` |

> The values above are **placeholders**. Never paste a real service-account private key or
> `.p8` key into documentation, a ticket, or a shared chat. See
> [secure handling](/push/providers#secure-handling).

### Provider response (safe fields only)

```json
{ "success": true, "data": {
  "id": 3,
  "provider": "fcm",
  "environment": "production",
  "enabled": true,
  "version": 2,
  "configured": true,
  "metadata": { "project_id": "your-firebase-project" },
  "validated_at": "2026-12-01T09:30:00Z"
} }
```

`credentials` is **never** present in any response. `configured` reflects whether usable
credentials are stored; `validated_at` is the last successful validation.

### Enable / disable (PUT)

```bash
curl -s -X PUT http://127.0.0.1:8080/api/apps/1/push/providers/3 \
  -H "X-Mozia-Api-Key: SERVER_KEY" \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"enabled":false}'
```

### Validate

`POST …/push/providers/{config}/validate` checks the stored credentials against the
provider and updates `validated_at` on success. Rotation and removal are covered in
[Provider setup](/push/providers#rotation).

## Send {#send}

```bash
curl -s -X POST http://127.0.0.1:8080/api/apps/1/push/send \
  -H "X-Mozia-Api-Key: SERVER_KEY" \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"title":"Order shipped","body":"Your order is on its way",
       "data":{"order_id":"1234"},
       "installation_ids":[42,43],
       "idempotency_key":"order-1234-shipped"}'
```

| Field | Required | Notes |
| --- | --- | --- |
| `title` | yes | Notification title |
| `body` | yes | Notification body |
| `data` | no | Arbitrary key/value payload delivered with the notification |
| `idempotency_key` | no | Repeats with the same key do not send twice; see below |
| `scheduled_at` | no | ISO 8601; defer the send to a future time |

### Targeting — exactly one

The body must carry **exactly one** target selector. Supplying none, an empty one, or
more than one is a `422` — **a missing or empty target never broadcasts**.

| Selector | Targets |
| --- | --- |
| `installation_ids: [ ... ]` | Specific installation records |
| `app_user_ids: [ ... ]` (or `user_ids: [ ... ]`) | All installations of those app users |
| `channels: [ ... ]` | Installations subscribed to those channels |
| `broadcast: true` | Every installation of the app — **must be explicit** |

A broadcast is only ever a broadcast when you write `broadcast: true`. There is no
implicit fan-out.

### Send status and error codes

| Status | Code | When |
| --- | --- | --- |
| `200` | — | Accepted and queued (or scheduled) |
| `422` | `VALIDATION_ERROR` | Missing/empty/conflicting target, or missing `title`/`body` |
| `409` | `PUSH_IDEMPOTENCY_CONFLICT` | Same `idempotency_key` reused with a conflicting payload |
| `501` | `PUSH_UNAVAILABLE` | No enabled, configured provider for the targeted devices |

::: tip provider_accepted is not device delivery
A successful send means Core **accepted and queued** the request, not that any device
received anything. Follow the notification's delivery statuses (below) for provider
outcomes, and remember Core has no device-delivery telemetry.
:::

## Schedule

A send with `scheduled_at` (ISO 8601) is created in the `scheduled` state and dispatched
to the queue when its time arrives, by the scheduler. It can be cancelled before it runs
(`DELETE …/push/notifications/{id}`). Scheduling requires a running scheduler and
persistent workers ([Operations](/push/operations#scheduling)).

## Notifications: history, detail, cancel, retry {#notifications-history-detail-cancel-retry}

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/apps/{app}/push/notifications` | List sent / scheduled notifications |
| `GET` | `/api/apps/{app}/push/notifications/{id}` | One notification, with `delivery_status_counts` |
| `DELETE` | `/api/apps/{app}/push/notifications/{id}` | Cancel (before a terminal provider outcome) |
| `POST` | `/api/apps/{app}/push/notifications/{id}/retry` | Retry failed deliveries |

### Detail

The detail response carries a per-status tally:

```json
{ "success": true, "data": {
  "id": 1001,
  "title": "Order shipped",
  "status": "processing",
  "scheduled_at": null,
  "delivery_status_counts": {
    "queued": 0, "processing": 2, "provider_accepted": 40,
    "retry_pending": 1, "outcome_unknown": 0, "failed": 1, "cancelled": 0
  }
} }
```

## Delivery statuses {#delivery-statuses}

Each per-device delivery carries one status. These are provider-side states; none of them
asserts that a device displayed the notification.

| Status | Meaning |
| --- | --- |
| `scheduled` | Created with a future `scheduled_at`, not yet queued |
| `queued` | Persisted and dispatched to the queue |
| `processing` | Claimed by a worker, an attempt is in flight |
| `provider_accepted` | FCM/APNs accepted the message — **not** proof of device delivery (terminal) |
| `retry_pending` | A temporary failure; will retry at the next attempt time |
| `outcome_unknown` | Ambiguous transport result; retried within bounds — **duplicate delivery is possible** |
| `failed` | Permanent failure or retries exhausted (terminal) |
| `cancelled` | Cancelled before a terminal provider outcome (terminal) |

`provider_accepted`, `failed` and `cancelled` are terminal. Core does not claim
exactly-once or at-most-once end-to-end delivery.

## Related

- [Push overview](/push/) · [Provider setup](/push/providers) ·
  [Device lifecycle](/push/lifecycle)
- [Operations](/push/operations) · [Security](/push/security) ·
  [Errors](/api/errors)
