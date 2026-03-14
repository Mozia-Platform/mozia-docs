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
  - Cloud functions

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

- REST API: `X-Mozia-App-Key`
- SDK: `appKey` in config

Keys can be restricted (read-only, scopes).
