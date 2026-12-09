# Push — CLI

The Mozia CLI runs the **privileged** push operations — configuring providers and sending
— from a terminal or a script. It authenticates with your existing dashboard login, which
Core accepts for these endpoints, so run `mozia login` first; you do not pass a server key.

::: warning Push is BETA in Core 1.3.0 — disabled by default
These push commands run against Core 1.3.0, where push is **Beta / experimental**,
**disabled by default** and not production-stable; real-device delivery is not independently
verified. They are included in the published `mozia-cli` 0.3.0 ([SDK status](/sdks/)). Until
an app has an enabled, configured provider, a send command reports `501 PUSH_UNAVAILABLE`.
:::

## Before you start

```bash
mozia login
```

The CLI uses that dashboard session (a Bearer credential) for every push command below. It
does **not** register device installations — that is a device, session-scoped operation
([Device lifecycle](/push/lifecycle)).

## Providers

```bash
# List and inspect
mozia push providers list --app <id>
mozia push providers inspect --app <id> --id <config>

# Configure FCM (credentials only from a file or stdin — never inline)
mozia push providers configure fcm --app <id> \
  --project-id <project> --environment production --enabled true \
  --credentials-file ./firebase-service-account.json
#   ...or: --credentials-stdin   (pipe the JSON in)

# Configure APNs
mozia push providers configure apns --app <id> \
  --team-id <team> --key-id <key> --bundle-id com.example.app \
  --environment sandbox --enabled true \
  --key-file ./AuthKey.p8
#   ...or: --key-stdin

# Rotate (same inputs as configure)
mozia push providers rotate fcm  --app <id> --credentials-file ./new-service-account.json
mozia push providers rotate apns --app <id> --key-file ./NewAuthKey.p8

# Validate (exit code 1 if the stored credentials are invalid)
mozia push providers validate --app <id> --id <config>

# Enable / disable / remove
mozia push providers enable  --app <id> --id <config>
mozia push providers disable --app <id> --id <config>
mozia push providers remove  --app <id> --id <config>
```

::: warning Secrets never go on the command line
Provider credentials are passed **only** via `--credentials-file` / `--credentials-stdin`
(FCM) and `--key-file` / `--key-stdin` (APNs). No flag ever takes raw secret material as an
argument, so secrets do not land in your shell history or process listing. Credentials are
stored **write-only**; responses show safe metadata only and never return the credential
([secure handling](/push/providers#secure-handling)).
:::

`validate` exits `1` when the stored credentials do not validate, so it is safe to use in a
deploy check.

## Send

Provide **exactly one** target. A missing, empty or conflicting target is rejected — the
CLI never broadcasts implicitly; a broadcast requires `--broadcast`.

```bash
mozia push send --app <id> --title "Order shipped" --body "Your order is on its way" \
  --data '{"order_id":"1234"}' \
  --installations 42,43 \
  --idempotency-key order-1234-shipped
```

| Target flag | Targets |
| --- | --- |
| `--installations <ids>` | Specific installation records |
| `--app-users <ids>` | All installations of those app users |
| `--users <ids>` | Legacy alias of `--app-users` |
| `--channels <names>` | Installations subscribed to those channels |
| `--broadcast` | Every installation of the app — explicit only |

| Other flag | Meaning |
| --- | --- |
| `--data <json>` | Arbitrary payload delivered with the notification |
| `--idempotency-key <key>` | Repeats with the same key do not send twice |
| `--schedule-at <iso8601>` | Defer the send to a future time |

A scheduled send requires a running scheduler and persistent workers
([Operations](/push/operations#scheduling)).

## Notifications

```bash
mozia push notifications list   --app <id> [--limit <n>] [--skip <n>]
mozia push notifications get    --app <id> --id <id>     # includes delivery-status counts
mozia push notifications cancel --app <id> --id <id>     # before a terminal outcome
mozia push notifications retry  --app <id> --id <id>     # retry failed deliveries
```

## What the outcomes mean

The CLI reports Core's codes and statuses unchanged — `501 PUSH_UNAVAILABLE` when no
enabled, configured provider matches the targets, `409 PUSH_IDEMPOTENCY_CONFLICT` on a
conflicting idempotency key, `422` on a bad target. Delivery statuses report **provider**
outcomes: `provider_accepted` means FCM/APNs accepted the message — **not** that a device
received or displayed it — and an ambiguous result can be retried, so duplicate delivery is
possible. See the [delivery statuses](/api/push#delivery-statuses).

## Related

- [REST API reference](/api/push) · [Provider setup](/push/providers)
- [Operations](/push/operations) · [CLI command reference](/sdks/cli-reference)
