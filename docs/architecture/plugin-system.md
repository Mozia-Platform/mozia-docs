# Plugin System

Mozia supports plugins for extending functionality. Plugins can add API routes, event listeners, and per-app configuration.

## Plugin Marketplace

Enable and configure plugins per app via the REST API. The per-app setting is stored for
the plugin to read; it does not add or remove routes, and the built-in `search` route
answers for every app ([Plugins API](/api/plugins)).

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/plugins` | GET | List all available plugins |
| `/api/apps/{app}/plugins` | GET | List plugins for an app |
| `/api/apps/{app}/plugins` | POST | Enable a plugin |
| `/api/apps/{app}/plugins/{pluginId}` | PUT | Update config |
| `/api/apps/{app}/plugins/{pluginId}` | DELETE | Disable a plugin |

See [Plugins API](/api/plugins) for full reference.

## Built-in plugins

| Plugin | ID | Description |
|--------|-----|-------------|
| Search (**Beta**) | `search` | `GET /api/apps/{app}/search?q=term` — a substring match over record JSON, **not** full-text search |
| Per-App Rate Limit | `rate-limit` | `GET /api/apps/{app}/rate-limit/config` |
| Analytics Export | `analytics` | `GET /api/apps/{app}/analytics/export` |

The catalog still names the search plugin "Full-Text Search"; that is its label, not
its behaviour. **Payments (Stripe)** is **excluded** from Mozia Core: the plugin and its
routes are absent unless `MOZIA_PAYMENTS_ENABLED=true`, and it is not supported even then.

## Structure

Plugins live in `plugins/` and are registered in `config/mozia.php`.

## Creating a plugin

1. Create folder `plugins/YourPlugin/`
2. Implement `PluginInterface` (extend `BasePlugin`)
3. Add it to `config/mozia.php` under `plugins.enabled`
4. Add a PSR-4 autoload entry in `composer.json` (the built-in plugins use `Plugins\\Search\\` →
   `plugins/search/`, and so on)
5. Run `composer dump-autoload`

## Extensibility points

- Event listeners (RecordCreated, etc.)
- API routes (use `mozia.context` middleware)
- Per-app config via `app_plugins` table
