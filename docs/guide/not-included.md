# Not included in Mozia Core

Some routes exist in Mozia Core but the features behind them are **not available**. This page
explains what each one does today, so an integration fails clearly instead of silently. The
summary table is on [Supported features](/guide/features#excluded-from-mozia-core).

## Push notifications (BETA, disabled by default)

Push is **not** an excluded feature: it ships in Core 1.3.0 as a **Beta** capability that is
**disabled by default**. See the [Push notifications](/push/) section for the full picture
(real-device delivery is not independently verified; provider acceptance is not device receipt).

- **Registering a device is self-service:** a client calls `/api/apps/{app}/me/installation`
  with its **app-user session** — the client SDKs ship `installations.register` /
  `updateToken` / `updateMetadata` / `remove`. A request with no session gets
  **`401 UNAUTHENTICATED`**.
- **Sending and configuring providers** need a **server key** (`X-Mozia-Api-Key`) or a
  dashboard session — never an app key. Until an operator enables and configures a provider
  per app, `POST /api/apps/{app}/push/send` answers **`501 PUSH_UNAVAILABLE`** and queues nothing.

## Cloud Code (functions and hooks)

No server-side code runs: cloud functions and lifecycle hooks such as `beforeSave` /
`afterSave` are not executed.

- Creating, activating or invoking a function or hook answers **`503 CLOUD_CODE_DISABLED`**.
  Listing, deleting and deactivating still work.
- The `functions` and `hooks` routes are served to a **dashboard session only**. No key type
  holds the Cloud Code capabilities, so every server key, the master key included, gets
  **`403 FORBIDDEN`**; an app key alone gets **`401 UNAUTHENTICATED`**.
- A hook that an earlier release left **active** makes every write to its collection fail with
  **`503 CLOUD_CODE_DISABLED`**, because Core will not let a write through without the logic
  the hook was meant to run. Deactivate or delete the hook from the dashboard to restore
  writes.

Run server-side logic in your own backend, calling the REST API with a server key. In Mozia Core
a key cannot act as an app user, a record written with a key has no app-user owner
(`created_by` is empty), and a key other than the master key reads only records whose ACL
has no `read` grant, which excludes every record an app user created
([Keys](/api/keys#what-a-key-reads)).

## Outbound webhooks

Core sends no outbound webhooks in the current release (Core 1.3.0). The `webhook_key` key
type exists but authorizes nothing.

An outbound webhooks subsystem (HMAC-signed, SSRF-protected record-change delivery) is in
development for an **upcoming** Core 1.4.0 release, which is unreleased. It is documented ahead
of time in the [Webhooks](/webhooks/) section so integrators can build against the frozen
contract; it is not part of the current release, and that section is unrelated to the
`webhook_key` key type.

## In the SDKs and the CLI

A client app must never hold a server key, so the client SDKs do not **send** push notifications
or run functions (registering this device for push via `installations.*` **is** supported — see
[Push](/push/)). Their `push` and `functions` methods remain only for source compatibility: they
are deprecated and fail **locally, without sending a request**, with code `CLIENT_UNSUPPORTED`
and no HTTP status.

The CLI runs with your dashboard token. `mozia push send` and `mozia functions deploy` reach the
server and report Core's `501` / `503` answers as they are, exiting `1`
([CLI command reference](/sdks/cli-reference#not-provided-by-mozia-core)).

## Other features that are not part of Core

- **Payments (Stripe plugin):** off unless `MOZIA_PAYMENTS_ENABLED=true`, and not supported
  even then.
- **Billing, quotas and hosted mode:** not part of Core; inert unless a hosted deployment
  enables them. There is no hosted Mozia service today; **Mozia Cloud is coming soon**.
