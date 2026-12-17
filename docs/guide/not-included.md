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

## Cloud Code (in-process functions and hooks)

No uploaded server-side code runs: the legacy **in-process** cloud functions and cloud hooks
(`beforeSave` / `afterSave` cloud code) are not executed.

- Creating, activating or invoking a function or hook answers **`503 CLOUD_CODE_DISABLED`**.
  Listing, deleting and deactivating still work.
- The `functions` and `hooks` routes are served to a **dashboard session only**. No key type
  holds the Cloud Code capabilities, so every server key, the master key included, gets
  **`403 FORBIDDEN`**; an app key alone gets **`401 UNAUTHENTICATED`**.
- A hook that an earlier release left **active** makes every write to its collection fail with
  **`503 CLOUD_CODE_DISABLED`**, because Core will not let a write through without the logic
  the hook was meant to run. Deactivate or delete the hook from the dashboard to restore
  writes.

::: warning Cloud Code hooks are not Lifecycle Hooks
This disabled, in-process `beforeSave` / `afterSave` cloud code is a **different feature** from
the external-HTTP [Lifecycle Hooks](/lifecycle-hooks/) added in **Core 1.5.0** (BETA). Lifecycle
Hooks call an HTTPS endpoint you control (SSRF-protected, HMAC-signed) before or after a write;
they run **no code inside Core** and do not change the Cloud Code status — it stays disabled and
still answers `503 CLOUD_CODE_DISABLED`.
:::

Run server-side logic in your own backend, calling the REST API with a server key — or let a
[Lifecycle Hook](/lifecycle-hooks/) call your backend on each write. In Mozia Core a key cannot
act as an app user, a record written with a key has no app-user owner (`created_by` is empty),
and a key other than the master key reads only records whose ACL has no `read` grant, which
excludes every record an app user created ([Keys](/api/keys#what-a-key-reads)).

## Outbound webhooks

Outbound webhooks shipped in **Core 1.4.0** as **BETA** — an HMAC-signed, SSRF-protected
record-change delivery subsystem — and are documented in the [Webhooks](/webhooks/) section.
They are disabled until an operator creates a subscription, and delivery is at-least-once
(a receiver may see a duplicate; ordering is not guaranteed). The legacy `webhook_key` key
type is a separate, unrelated placeholder that authorizes nothing.

## Lifecycle Hooks

Lifecycle Hooks are **not** an excluded feature: they ship in **Core 1.5.0** as a **BETA**
external-HTTP subsystem and are documented in the [Lifecycle Hooks](/lifecycle-hooks/) section.
A hook calls an app-scoped HTTPS endpoint (SSRF-protected, HMAC-signed, reusing the webhooks
transport) **before** or **after** a record write — a before hook may validate, transform, or
reject the write and **fails the write closed** if its receiver is unavailable, and after hooks
are at-least-once. They run **no code inside Core**, so they are distinct from the disabled
in-process Cloud Code hooks above, which still answer `503 CLOUD_CODE_DISABLED`. The feature is
inert until an operator creates an active hook, and management is server-side only.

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
