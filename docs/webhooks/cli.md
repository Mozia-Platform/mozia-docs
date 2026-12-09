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
mozia webhook list --app <id>

# Create — the signing secret is printed exactly once. Capture it now.
mozia webhook create --app <id> \
  --name "Orders sync" \
  --url https://hooks.example.com/mozia \
  --event record.created --event record.updated --event record.deleted \
  --collection <collectionId>        # optional

# Inspect one
mozia webhook inspect --app <id> --id <webhookId>

# Update (any subset of fields)
mozia webhook update --app <id> --id <webhookId> \
  --event record.created --event record.updated \
  --enabled true

# Enable / disable
mozia webhook enable  --app <id> --id <webhookId>
mozia webhook disable --app <id> --id <webhookId>

# Rotate the signing secret — new secret printed exactly once
mozia webhook rotate-secret --app <id> --id <webhookId>

# Delete (soft delete)
mozia webhook remove --app <id> --id <webhookId>
```

::: danger The signing secret is printed once
`create` and `rotate-secret` print the 64-hex signing secret a single time. Redirect it
straight into your secret store; it is never shown again and no other command reveals it. Do
not paste it into a shared chat or a ticket.
:::

## Deliveries

```bash
# History
mozia webhook deliveries list --app <id> --id <webhookId>

# Inspect one delivery
mozia webhook deliveries inspect --app <id> --id <webhookId> --delivery <deliveryId>

# Retry a failed / cancelled delivery (exit code 1 and a 409 message if it is not retryable)
mozia webhook deliveries retry --app <id> --id <webhookId> --delivery <deliveryId>

# Send a synthetic test delivery (signed, SSRF-checked)
mozia webhook test --app <id> --id <webhookId>
```

## Exit codes and errors

The CLI reports Core's answers as they are and exits non-zero on failure — for example a `409`
when you retry a delivery that is already `delivered` or in flight, or a `422` when a URL is not
HTTPS or not an allowed destination. See [Errors](/api/errors) and the
[REST API reference](/api/webhooks) for the exact codes.

## Command reference

| Command | REST operation |
| --- | --- |
| `webhook list` | [`GET …/webhooks`](/api/webhooks#list-subscriptions) |
| `webhook create` | [`POST …/webhooks`](/api/webhooks#create-a-subscription) |
| `webhook inspect` | [`GET …/webhooks/{id}`](/api/webhooks#show-a-subscription) |
| `webhook update` | [`PATCH …/webhooks/{id}`](/api/webhooks#update-a-subscription) |
| `webhook enable` | [`POST …/webhooks/{id}/enable`](/api/webhooks#enable-a-subscription) |
| `webhook disable` | [`POST …/webhooks/{id}/disable`](/api/webhooks#disable-a-subscription) |
| `webhook rotate-secret` | [`POST …/webhooks/{id}/rotate-secret`](/api/webhooks#rotate-secret) |
| `webhook remove` | [`DELETE …/webhooks/{id}`](/api/webhooks#delete-a-subscription) |
| `webhook deliveries list` | [`GET …/deliveries`](/api/webhooks#list-deliveries) |
| `webhook deliveries inspect` | [`GET …/deliveries/{delivery}`](/api/webhooks#show-a-delivery) |
| `webhook deliveries retry` | [`POST …/deliveries/{delivery}/retry`](/api/webhooks#retry-a-delivery) |
| `webhook test` | [`POST …/webhooks/{id}/test`](/api/webhooks#test-a-subscription) |

## Next

- [JavaScript server SDK](/webhooks/sdk-javascript) — the same operations in code
- [Dashboard](/webhooks/dashboard) — manage subscriptions in the UI
- [REST API reference](/api/webhooks)
