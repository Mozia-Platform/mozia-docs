# Lifecycle Hooks — CLI

:::warning Lifecycle Hooks are BETA in Core 1.5.0
Lifecycle Hooks ship in **Core 1.5.0** as **BETA**: the feature is inert until an operator
creates an **active** hook, a **before** hook that cannot be satisfied **fails the write closed**,
and **after** hooks are delivered **at-least-once** — deduplicate on `Mozia-Hook-Correlation-Id`.
See the [Lifecycle Hooks overview](/lifecycle-hooks/).
:::

The CLI runs the **privileged** lifecycle-hook operations from a terminal or a script. It
authenticates with your existing dashboard login (Core accepts it for these endpoints), so run
`mozia login` first — you do not pass a server key on the command line.

## Before you start

```bash
mozia login
```

Every command below uses that dashboard session, which is authorized by the lifecycle-hook app
abilities.

## Hooks

```bash
# List
mozia lifecycle-hook list --app <id>

# Create — the signing secret is printed exactly once. Capture it now.
mozia lifecycle-hook create --app <id> \
  --event beforeCreate \
  --url https://hooks.example.com/mozia/validate \
  --collection <collectionId>        # optional; omit for app-wide \
  --transform-allowed \
  --priority 0 \
  --description "Validate and normalise new orders"

# Inspect one
mozia lifecycle-hook show --app <id> --id <hookId>

# Update (any subset; event/phase are immutable)
mozia lifecycle-hook update --app <id> --id <hookId> \
  --priority 10 \
  --no-transform-allowed

# Activate / deactivate
mozia lifecycle-hook activate   --app <id> --id <hookId>
mozia lifecycle-hook deactivate --app <id> --id <hookId>

# Rotate the signing secret — new secret printed exactly once
mozia lifecycle-hook rotate-secret --app <id> --id <hookId>

# Delete
mozia lifecycle-hook delete --app <id> --id <hookId>
```

::: danger The signing secret is printed once
`create` and `rotate-secret` print the 64-hex signing secret a single time. Redirect it straight
into your secret store; it is never shown again and no other command reveals it. Do not paste it
into a shared chat or a ticket.
:::

## Diagnostics and testing

```bash
# Execution history — outcomes, status codes, durations, correlation ids
mozia lifecycle-hook executions --app <id> --id <hookId>

# Send a synthetic signed test request (SSRF-checked; writes no record)
mozia lifecycle-hook test --app <id> --id <hookId>
```

## Exit codes and errors

The CLI reports Core's answers as they are and exits non-zero on failure — for example a `422`
when a URL is not HTTPS or not an allowed destination, a `409` on a stale-record conflict, or a
`503` when the feature is disabled. See [Errors](/api/errors) and the
[REST API reference](/api/lifecycle-hooks) for the exact codes.

## Command reference

| Command | REST operation |
| --- | --- |
| `lifecycle-hook list` | [`GET …/lifecycle-hooks`](/api/lifecycle-hooks#list-hooks) |
| `lifecycle-hook create` | [`POST …/lifecycle-hooks`](/api/lifecycle-hooks#create-a-hook) |
| `lifecycle-hook show` | [`GET …/lifecycle-hooks/{hook}`](/api/lifecycle-hooks#show-a-hook) |
| `lifecycle-hook update` | [`PATCH …/lifecycle-hooks/{hook}`](/api/lifecycle-hooks#update-a-hook) |
| `lifecycle-hook activate` | [`POST …/lifecycle-hooks/{hook}/activate`](/api/lifecycle-hooks#activate-a-hook) |
| `lifecycle-hook deactivate` | [`POST …/lifecycle-hooks/{hook}/deactivate`](/api/lifecycle-hooks#deactivate-a-hook) |
| `lifecycle-hook rotate-secret` | [`POST …/lifecycle-hooks/{hook}/rotate-secret`](/api/lifecycle-hooks#rotate-secret) |
| `lifecycle-hook delete` | [`DELETE …/lifecycle-hooks/{hook}`](/api/lifecycle-hooks#delete-a-hook) |
| `lifecycle-hook executions` | [`GET …/lifecycle-hooks/{hook}/executions`](/api/lifecycle-hooks#list-executions) |
| `lifecycle-hook test` | [`POST …/lifecycle-hooks/{hook}/test`](/api/lifecycle-hooks#test-a-hook) |

## Next

- [JavaScript server SDK](/lifecycle-hooks/sdk-javascript) — the same operations in code
- [Dashboard](/lifecycle-hooks/dashboard) — manage hooks in the UI
- [REST API reference](/api/lifecycle-hooks)
