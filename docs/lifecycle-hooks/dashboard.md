# Lifecycle Hooks — Dashboard

:::warning Lifecycle Hooks are BETA in Core 1.5.0
Lifecycle Hooks ship in **Core 1.5.0** as **BETA**: the feature is inert until an operator
creates an **active** hook, a **before** hook that cannot be satisfied **fails the write closed**,
and **after** hooks are delivered **at-least-once** — deduplicate on `Mozia-Hook-Correlation-Id`.
See the [Lifecycle Hooks overview](/lifecycle-hooks/).
:::

An authorized dashboard session can run the same lifecycle-hook operations as the REST API, for
operators and app administrators who prefer not to script them.

## Access

Lifecycle-hook management in the dashboard is gated by the **App policy**:

- A **view** ability — list hooks and inspect execution history (read).
- A **manage** ability — create, update, activate/deactivate, rotate the secret, delete, and test
  (write).

A dashboard session passes the API key middleware on app membership and is then re-checked against
these abilities in the controller — the check reads the request's `principal`, not an app context,
so it does not repeat the historical push authorization gap. A session without the ability gets
`403 FORBIDDEN`; it cannot see or change another app's hooks.

## What you can do

- **List and inspect hooks** — event, phase, URL, collection scope, priority, `transform_allowed`,
  and active state.
- **Create a hook** — choose the event (`beforeCreate` … `afterDelete`), enter the HTTPS URL,
  optionally scope it to a collection, set a priority, and decide whether a before hook may
  transform the write. The signing secret is shown **once** on creation — copy it immediately.
- **Edit a hook** — change the URL, priority, timeout, `transform_allowed`, description, or active
  state. The event and phase are fixed at creation.
- **Activate / deactivate** — pause or resume a hook without deleting it. Deactivating is the way
  to stop a broken **before** hook from failing writes closed.
- **View execution history** — per-execution outcome (`allowed`, `transformed`, `rejected`,
  `delivered`, `failed`, `timeout`, `blocked`, `skipped`), status code, duration, attempt, and the
  correlation id.
- **Rotate the signing secret** — the new secret is shown **once**.
- **Send a test request** — a signed, SSRF-checked synthetic request to validate a receiver;
  it writes no record.

## The signing secret is shown once

When you create a hook or rotate its secret, the dashboard displays the 64-hex signing secret **a
single time**. Copy it into your secret store before leaving the screen — it is not retrievable
afterwards, and no other view reveals it. If you lose it, rotate to issue a new one.

## Not to be confused with Cloud Code

The dashboard's Cloud Code **functions** and **hooks** screens are a **different, disabled**
feature — an in-process hook left active there makes writes fail with `503 CLOUD_CODE_DISABLED`
([Not included](/guide/not-included#cloud-code-functions-and-hooks)). Lifecycle Hooks are the
external-HTTP subsystem described here and have no effect on those screens.

## Related

- [REST API reference](/api/lifecycle-hooks) — the operations behind each screen
- [Managing hooks](/lifecycle-hooks/hooks) · [Before vs after semantics](/lifecycle-hooks/semantics)
- [The hook contract](/lifecycle-hooks/contract) — what the secret is for
