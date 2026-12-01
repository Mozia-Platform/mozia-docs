# Push — CLI

The Mozia CLI runs with **server credentials**, so it is the right place to configure
providers and send from a terminal or a script. This page explains what the CLI does for
push and reports Core's codes as they are; the **exact command names, flags and output are
pending** and will be filled in from the CLI itself.

::: danger Upcoming — not in the released packages
Push commands target the **unreleased Core 1.3.0 candidate**. The CLI itself is published
to npm only at an **older** version than the candidate described across these docs
([SDK status](/sdks/)). Against a released Core, a send command reports
`501 PUSH_UNAVAILABLE`.
:::

::: warning Commands pending
The concrete push command syntax (names, subcommands, flags) is **not** finalised in this
document. Do not treat anything below as literal CLI usage — it describes the operations
the CLI will cover. Exact commands will replace the placeholders here.
:::

## What the CLI covers

Because it holds a server key, the CLI can do the **privileged** push operations — the same
ones as [`…/push/*`](/api/push):

- Configure, validate, enable/disable and remove providers (FCM / APNs).
- Send a notification to installations, app users, channels, or an explicit broadcast.
- Schedule a send for a future time.
- List notification history, inspect one (with delivery-status counts), cancel, and retry.

It does **not** register device installations — that is a device, session-scoped operation
([Device lifecycle](/push/lifecycle)).

## Commands (pending)

<!-- PENDING: exact CLI commands from the Lead/CLI agent — replace the placeholders below -->

```bash
# PLACEHOLDER — not the final CLI syntax. Awaiting exact commands.
# Configure a provider (write-only credentials; use a file or env, never inline secrets):
#   mozia push providers add --app 1 --provider fcm ...        # PENDING
# Validate it:
#   mozia push providers validate --app 1 --config 3           # PENDING
# Send (exactly one target):
#   mozia push send --app 1 --title "..." --body "..." --installation 42   # PENDING
# History / inspect / cancel / retry:
#   mozia push notifications list --app 1                       # PENDING
```

Until the commands land, the [REST API reference](/api/push) is the authoritative contract
for paths, fields, targeting rules (exactly one target; a missing target never
broadcasts), status codes and delivery statuses — the CLI maps onto those endpoints and
reports Core's codes (`501 PUSH_UNAVAILABLE`, `409 PUSH_IDEMPOTENCY_CONFLICT`, `422`
validation) unchanged.

## Handling credentials safely

Provider credentials are secrets. When the commands are documented, pass them from a file
or environment variable, never inline on the command line (where they land in shell
history and process listings). Mozia stores credentials **write-only** and never returns
them ([secure handling](/push/providers#secure-handling)).

## Related

- [REST API reference](/api/push) · [Provider setup](/push/providers)
- [Operations](/push/operations) · [CLI command reference](/sdks/cli-reference)
