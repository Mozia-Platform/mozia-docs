# Apps

An **app** is the top-level container in Mozia. Everything belongs to an app.

## What is an app?

- One Mozia instance can host **multiple apps**
- Each app has its own:
  - Collections
  - Records
  - App users
  - Sessions
  - API keys

## Use cases

- **SaaS**: One app per tenant
- **Multi-product**: One app per product
- **Environments**: Separate apps for staging/production

## Creating an app

Via dashboard or REST API:

```http
POST /api/apps
{"name": "My App"}
```

## App keys

Each app has API keys. Use them for:

- REST API: `X-Mozia-App-Key` on record, file, auth and realtime routes;
  management routes (`apps`, `keys`, `roles`, `sessions`, `installations`, `plugins`)
  read `X-Mozia-Api-Key` with a secret key, or a dashboard session
- SDK: `appKey` in config — a **public** key (`javascript_key`, `client_key`,
  `dotnet_key`) only

Keys can be restricted (read-only, scopes).
