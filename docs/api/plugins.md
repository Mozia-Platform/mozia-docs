# Plugins API

Manage plugins per app via the REST API.

::: warning Search is Beta, and not full-text
The catalog labels the `search` plugin "Full-Text Search" (that is what the API returns
below). In Mozia Core, search is **Beta** and is a substring match over record JSON, not
full-text search. The Payments plugin is excluded from Mozia Core and absent from the
catalog unless `MOZIA_PAYMENTS_ENABLED=true`.
:::

::: warning Per-app settings do not switch routes
Enabling, disabling or configuring a plugin for an app stores the setting; it does not add
or remove the plugin's routes. `GET /api/apps/{app}/search` answers whether or not `search`
is enabled for the app, and the `rate-limit` plugin's `requests_per_minute` is stored and
returned by `GET /api/apps/{app}/rate-limit/config` but **not enforced**: SDK rate limits
come from the server configuration (`MOZIA_RATE_LIMIT_SDK_REQUESTS`,
`MOZIA_RATE_LIMIT_APP_REQUESTS`).
:::

## List available plugins

```http
GET /api/plugins
```

**Auth:** None (public)

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "id": "search",
      "name": "Full-Text Search",
      "version": "1.0.0",
      "description": "Full-text search across records in your collections.",
      "category": "search"
    },
    {
      "id": "rate-limit",
      "name": "Per-App Rate Limit",
      "version": "1.0.0",
      "description": "Configure custom rate limits per app.",
      "category": "rate-limit"
    }
  ]
}
```

## List plugins for an app

```http
GET /api/apps/{app}/plugins
```

**Auth:** `X-Mozia-Api-Key` (secret key) or a dashboard session of the app's owner or a platform administrator

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "id": "search",
      "name": "Full-Text Search",
      "version": "1.0.0",
      "description": "Full-text search across records in your collections.",
      "category": "search",
      "enabled": true,
      "config": {}
    }
  ]
}
```

## Enable a plugin

```http
POST /api/apps/{app}/plugins
Content-Type: application/json

{
  "plugin_id": "rate-limit",
  "config": {
    "requests_per_minute": 200
  }
}
```

**Auth:** `X-Mozia-Api-Key` (secret key) or a dashboard session of the app's owner or a platform administrator

**Response:** `201 Created`

```json
{
  "success": true,
  "data": {
    "plugin_id": "rate-limit",
    "enabled": true,
    "config": { "requests_per_minute": 200 }
  }
}
```

## Update plugin config

```http
PUT /api/apps/{app}/plugins/{pluginId}
Content-Type: application/json

{
  "config": { "requests_per_minute": 300 },
  "enabled": true
}
```

**Auth:** `X-Mozia-Api-Key` (secret key) or a dashboard session of the app's owner or a platform administrator

## Disable a plugin

```http
DELETE /api/apps/{app}/plugins/{pluginId}
```

**Auth:** `X-Mozia-Api-Key` (secret key) or a dashboard session of the app's owner or a platform administrator

**Response:** `200 OK` with `{ "success": true, "message": "Plugin disabled." }`
