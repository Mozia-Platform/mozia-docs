# Push in the dashboard

The dashboard gives the app owner a signed-in, server-session view of push — the same
privileged operations as the [REST API](/api/push), without a server key in a script. It
is organised into tabs.

::: warning Push is BETA in Core 1.3.0 — disabled by default
The Push dashboard tabs are **released in Core 1.3.0**, where push is **Beta / experimental**
and **disabled by default**. They are not present in Core 1.2.0 and earlier. Until a provider
is enabled and configured, sending answers `501 PUSH_UNAVAILABLE`; real-device delivery is not
independently verified and push is not production-stable in this release.
:::

A dashboard session authenticates the owner or a platform administrator; it is accepted on
the privileged push routes in place of a server key. Actions are permission-gated — a
session that may not perform an action does not see it enabled.

## Tabs

### Overview

A summary of the app's push setup and recent activity: which providers are configured and
enabled, and recent notification outcomes. It uses the same provider-side signals as the
API — it reports provider acceptance and delivery statuses, **not** device delivery.

### Providers

Configure the app's FCM and APNs credentials (bring your own credentials). You can store a
provider, validate it, enable or disable it, and remove it. Credentials are **write-only**:
you enter them here and the dashboard never displays them again, showing only safe fields
(provider, environment, enabled, `configured`, `validated_at`). Full field-by-field setup:
[Provider setup](/push/providers).

### Device installations

Lists the app's registered installations with **masked** tokens (last 6 characters,
masked) — never a usable token. Remember that an installation's token is not proof of who
owns the device; ownership lives with the session that registered it
([why](/push/lifecycle#not-proof)). A privileged user can remove a stale installation here.

### Compose

Compose and send a notification: title, body, optional data payload, and **exactly one**
target — specific installations, app users, channels, or an explicit broadcast. A missing
or empty target is rejected; the dashboard never broadcasts implicitly. An optional
idempotency key prevents a duplicate send.

### Scheduled

Create and review sends with a future time (`scheduled_at`), and cancel one before it runs.
Scheduled sends require a running scheduler and persistent workers
([Operations](/push/operations#scheduling)); if those are not running, scheduled sends are
not dispatched.

### Delivery history

Lists past notifications with their status and per-status delivery counts
(`provider_accepted`, `retry_pending`, `outcome_unknown`, `failed`, …). From here a
permitted user can **cancel** a notification that has not reached a terminal outcome and
**retry** failed deliveries. These actions are permission-gated.

The history also surfaces a **worker-health indicator**. Treat it as a **proxy signal with
limitations**, not a guarantee: it reflects recent worker activity and may lag or misreport
during restarts or queue backlogs. A healthy indicator does not prove a specific
notification reached any device, and provider acceptance is still not device delivery. Use
[Operations → troubleshooting](/push/operations#troubleshooting) when outcomes look wrong.

## No fictional guarantees

The dashboard reports what Core knows: queued, processing, provider-accepted, retrying,
failed, cancelled, and ambiguous (`outcome_unknown`) outcomes. It does not and cannot show
that a notification was displayed on a device — Core has no device-delivery telemetry, and
duplicate delivery is possible after an ambiguous result.

## Related

- [REST API reference](/api/push) · [Provider setup](/push/providers)
- [Device lifecycle](/push/lifecycle) · [Operations](/push/operations) ·
  [Security](/push/security)
