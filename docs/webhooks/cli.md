# Webhooks — CLI

::: warning Upcoming in Core 1.4.0 — not in the current release
Webhook management is part of the **unreleased** Core 1.4.0 contract. The current public
release is **Core 1.3.0**, and these commands are **not** in the currently published
`mozia-cli`. The commands below document the frozen operation set; the final command names
ship with a future CLI release. See the [Webhooks overview](/webhooks/).
:::

The CLI runs the **privileged** webhook operations from a terminal or a script. It authenticates
with your existing dashboard login (Core accepts it for these endpoints), so run `mozia login`
first — you do not pass a server key on the command line.

## Before you start

```bash
mozia login
```

Every command below uses that dashboard session, which is authorized by the
`viewWebhooks` / `manageWebhooks` app abilities.

## Subscriptions

```bash
# List
mozia webhooks list --app <id>

# Create — the signing secret is printed exactly once. Capture it now.
mozia webhooks create --app <id> \
  --name "Orders sync" \
  --url https://hooks.example.com/mozia \
  --event record.created --event record.updated --event record.deleted \
  --collection <collectionId>        # optional

# Inspect one
mozia webhooks show --app <id> --id <webhookId>

# Update (any subset of fields)
mozia webhooks update --app <id> --id <webhookId> \
  --event record.created --event record.updated \
  --enabled true

# Enable / disable
mozia webhooks enable  --app <id> --id <webhookId>
mozia webhooks disable --app <id> --id <webhookId>

# Rotate the signing secret — new secret printed exactly once
mozia webhooks rotate-secret --app <id> --id <webhookId>

# Delete (soft delete)
mozia webhooks delete --app <id> --id <webhookId>
```

::: danger The signing secret is printed once
`create` and `rotate-secret` print the 64-hex signing secret a single time. Redirect it
straight into your secret store; it is never shown again and no other command reveals it. Do
not paste it into a shared chat or a ticket.
:::

## Deliveries

```bash
# History
mozia webhooks deliveries list --app <id> --id <webhookId>

# Inspect one delivery
mozia webhooks deliveries show --app <id> --id <webhookId> --delivery <deliveryId>

# Retry a failed / cancelled delivery (exit code 1 and a 409 message if it is not retryable)
mozia webhooks deliveries retry --app <id> --id <webhookId> --delivery <deliveryId>

# Send a synthetic test delivery (signed, SSRF-checked)
mozia webhooks test --app <id> --id <webhookId>
```

## Exit codes and errors

The CLI reports Core's answers as they are and exits non-zero on failure — for example a `409`
when you retry a delivery that is already `delivered` or in flight, or a `422` when a URL is not
HTTPS or not an allowed destination. See [Errors](/api/errors) and the
[REST API reference](/api/webhooks) for the exact codes.

## Command reference

| Command | REST operation |
| --- | --- |
| `webhooks list` | [`GET …/webhooks`](/api/webhooks#list-subscriptions) |
| `webhooks create` | [`POST …/webhooks`](/api/webhooks#create-a-subscription) |
| `webhooks show` | [`GET …/webhooks/{id}`](/api/webhooks#show-a-subscription) |
| `webhooks update` | [`PATCH …/webhooks/{id}`](/api/webhooks#update-a-subscription) |
| `webhooks enable` | [`POST …/webhooks/{id}/enable`](/api/webhooks#enable-a-subscription) |
| `webhooks disable` | [`POST …/webhooks/{id}/disable`](/api/webhooks#disable-a-subscription) |
| `webhooks rotate-secret` | [`POST …/webhooks/{id}/rotate-secret`](/api/webhooks#rotate-secret) |
| `webhooks delete` | [`DELETE …/webhooks/{id}`](/api/webhooks#delete-a-subscription) |
| `webhooks deliveries list` | [`GET …/deliveries`](/api/webhooks#list-deliveries) |
| `webhooks deliveries show` | [`GET …/deliveries/{delivery}`](/api/webhooks#show-a-delivery) |
| `webhooks deliveries retry` | [`POST …/deliveries/{delivery}/retry`](/api/webhooks#retry-a-delivery) |
| `webhooks test` | [`POST …/webhooks/{id}/test`](/api/webhooks#test-a-subscription) |

## Next

- [JavaScript server SDK](/webhooks/sdk-javascript) — the same operations in code
- [Dashboard](/webhooks/dashboard) — manage subscriptions in the UI
- [REST API reference](/api/webhooks)
