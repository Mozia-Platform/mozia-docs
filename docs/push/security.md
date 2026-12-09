# Push security

Push touches two sensitive things: provider credentials that can send to your users, and
device tokens tied to accounts. Mozia's design keeps the client/server boundary strict,
scopes installation ownership to the session, and never discloses secrets. This page
collects the guarantees and the rules you must follow.

::: warning Push is BETA in Core 1.3.0 — disabled by default
This describes push as **released in Core 1.3.0**, where it is **Beta / experimental** and
**disabled by default**. In Core 1.2.0 and earlier, sending is off (`501 PUSH_UNAVAILABLE`)
and installation records exist but are inert. Even in 1.3.0, real-device delivery is not
independently verified and push is not production-stable.
:::

## App isolation

Push is per app. An app's providers, installations and notifications are scoped to that
app and are never visible or usable from another app. One app cannot send to another app's
installations, and configuring a provider on one app has no effect on any other.

## Client vs. server: the key boundary {#key-boundaries}

Push follows the same split as the rest of the API ([headers](/api/#headers)):

| Operation | Credential | Where it may run |
| --- | --- | --- |
| Register / update / remove **own** installation | App key **+ session token** | Client (mobile / browser) |
| Configure providers, **send**, schedule, history | **Server key** or dashboard session | Server / dashboard only |

- **No server keys in mobile or browser apps.** A server key can configure providers and
  send to every user; shipping one in a client app exposes that power to anyone who
  inspects the bundle. The client SDKs deliberately cannot send: `push.send` /
  `push.register` fail locally with `CLIENT_UNSUPPORTED`.
- A privileged route reached with only an app key answers `401 UNAUTHENTICATED`.

## Session-scoped installation ownership

A device registers itself with its **session token**; the owner is the session's app user.
The request body **cannot** set `app_user_id` — there is no way to register a device as
someone else by passing an id. This means:

- An installation always belongs to the authenticated user who created it.
- A different user on the same device must sign in and re-register under their own session
  (account switching), which is gated by ownership and token conflicts
  ([lifecycle](/push/lifecycle#conflicts)).
- A revoked or expired session cannot modify installations (`401`), so stale sessions
  cannot re-point a device.

## A token is not proof of ownership

A push token is a **delivery address**, not a credential. It is not secret like a password,
can be rotated by the OS, and can move between users on a shared device. Mozia therefore
never derives identity from a token — ownership comes from the session, never the token or
a body field. Seeing a token (or an installation record) does not let anyone claim an
account. See [why, in detail](/push/lifecycle#not-proof).

## Write-only provider credentials

Service-account keys and APNs `.p8` keys are **write-only**: Mozia accepts them to send,
and **never returns them** in any response. Provider responses carry only safe fields
(provider, environment, enabled, `configured`, `validated_at`, non-secret metadata). This
means:

- A compromised read path cannot exfiltrate provider credentials through the API.
- Rotation is one-directional — you replace credentials, you never read the old ones.
- Keep your own copy of the credential file in a secrets manager; store nothing secret in
  the repository or in docs ([secure handling](/push/providers#secure-handling)).

Stored credentials are encrypted at rest with the application encryption key; protect and
rotate that key as part of operations ([rotation](/push/operations#rotation)).

## Token privacy and masked responses {#token-privacy}

Device tokens are never echoed in full. Every installation response exposes only a
**masked suffix** (`device_token_suffix`, the last 6 characters, masked). No endpoint —
self-install, privileged list, or dashboard — returns a usable token. This limits the
blast radius of a leaked response or an over-broad read.

## Explicit broadcast

A send fans out to everyone **only** when you write `broadcast: true`. A missing, empty or
conflicting target is a `422` — Mozia **never** broadcasts by accident. This prevents a
malformed request from notifying your entire user base.

## Authorization

Privileged push actions are authorized per session/key and are **permission-gated** in the
dashboard: a session that may not configure providers, send, cancel or retry does not get
those actions enabled. Use the least-privileged key type that the operation requires
([Keys](/api/keys#types)).

## Rate limiting

Push respects your providers' quotas and Mozia's request rate limits; a throttled request
carries a `Retry-After` header where the platform applies one, and provider-side throttling
surfaces as `retry_pending` with bounded retries. Do not attempt to out-send your FCM/APNs
limits ([Operations → rate limits](/push/operations#rate-limits)).

## Idempotency

An `idempotency_key` on a send prevents an accidental duplicate send (for example on a
retry of your own request). Reusing a key with a **conflicting** payload is rejected with
`409 PUSH_IDEMPOTENCY_CONFLICT`. Idempotency guards your *send request*; it does not change
the fact that ambiguous provider outcomes can still cause a device to receive a duplicate
([ambiguous outcomes](/push/operations#ambiguous-outcomes-and-possible-duplicates)).

## Logout and account switching

- **Remove the installation on logout**, while the session is still valid, so a signed-out
  user's device stops receiving their notifications.
- **On account switch**, remove under the previous session, then register under the new
  one, so the device's token is re-pointed to the correct owner rather than leaking
  notifications across accounts.

## Related

- [Device lifecycle](/push/lifecycle) · [Provider setup](/push/providers) ·
  [Operations](/push/operations)
- [REST API reference](/api/push) · [Guide: Security](/guide/security)
