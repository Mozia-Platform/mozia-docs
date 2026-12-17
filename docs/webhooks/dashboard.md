# Webhooks — Dashboard

:::warning Webhooks are BETA in Core 1.4.0
Webhooks ship in **Core 1.4.0** as **BETA**: Core sends no outbound webhooks until an operator creates a subscription, and delivery is **at-least-once** — a receiver may see a duplicate and ordering is not guaranteed; an HTTP 2xx means the endpoint accepted the request, not that it finished processing it. See the [Webhooks overview](/webhooks/).
:::

The dashboard provides a UI for the same webhook operations as the REST API, for operators and
app administrators who prefer not to script them.

## Access

Webhook management in the dashboard is gated by the App policy abilities:

- **`viewWebhooks`** — view subscriptions and delivery history (read).
- **`manageWebhooks`** — create, update, enable/disable, rotate the secret, delete, retry, and
  test (write).

A dashboard session passes the API key middleware on app membership and is then re-checked
against these abilities in the controller. A session without the ability gets `403 FORBIDDEN`;
it cannot see or change another app's subscriptions.

## What you can do

- **List and inspect subscriptions** — URL, selected events, collection scope, enabled state,
  and the current `secret_version`.
- **Create a subscription** — enter the HTTPS URL, pick the events
  (`record.created` / `record.updated` / `record.deleted`), and optionally scope it to a
  collection. The signing secret is shown **once** on creation — copy it immediately.
- **Edit a subscription** — change the name, URL, events, collection scope, or enabled state.
- **Enable / disable** — pause or resume delivery without deleting the subscription.
- **Rotate the signing secret** — the new secret is shown **once**; `secret_version`
  increments.
- **View delivery history** — per-delivery status, attempt count, last status code, last error
  code, and a bounded response summary.
- **Retry a failed delivery** — available only for a `failed` or `cancelled` delivery.
- **Send a test delivery** — a signed, SSRF-checked synthetic delivery to validate a receiver.

## The signing secret is shown once

When you create a subscription or rotate its secret, the dashboard displays the 64-hex signing
secret **a single time**. Copy it into your secret store before leaving the screen — it is not
retrievable afterwards, and no other view reveals it. If you lose it, rotate to issue a new
one.

## Related

- [REST API reference](/api/webhooks) — the operations behind each screen
- [Subscriptions](/webhooks/subscriptions) · [Delivery and retries](/webhooks/delivery)
- [Signatures](/webhooks/signatures) — what the secret is for
