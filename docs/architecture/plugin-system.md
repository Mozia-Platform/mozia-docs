# Plugin System

Mozia supports plugins for extending functionality.

## Structure

Plugins live in `plugins/` and are registered in config.

## Example: Search plugin

The Search plugin adds full-text search to collections. It:

- Indexes record data
- Exposes search API
- Integrates with query engine

## Creating a plugin

1. Create folder `plugins/YourPlugin/`
2. Register in `config/modules.php` or plugin config
3. Implement hooks/listeners as needed
4. Expose API routes if needed

## Extensibility points

- Event listeners (RecordCreated, etc.)
- API routes
- Dashboard pages (Inertia)
- Query operators (custom `$` operators)
