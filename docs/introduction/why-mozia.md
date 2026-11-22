# Why Mozia?

Compare Mozia to other backend platforms and see why developers choose it.

## Platform comparison

| Platform | Limitation |
|----------|------------|
| **Firebase** | Closed source, vendor lock-in, limited querying |
| **Supabase** | Limited built-in devtools, SQL-focused |
| **Parse Server** | Outdated architecture, maintenance concerns |
| **Appwrite** | Different focus, fewer realtime features |

## Mozia advantages

### Built-in DevTools

Mozia ships with 8 debugging tools. They are **off by default** in Core 1.0; enable them with
`MOZIA_DEVTOOLS_ENABLED=true` (development environments, not production):

- **Query Playground** — Test queries before coding
- **Query Analyzer** — SQL execution plans
- **API Debugger** — Inspect and replay requests
- **Realtime Tester** — Test LiveQuery subscriptions
- **Event Inspector** — Trace record events
- **Time Travel** — Record version history
- **Subscription Visualizer** — Understand query matching
- **Event Logs** — Audit trail

Most platforms don't offer this. You debug in production.

### Powerful query engine

Parse-style operators:

- `$gt`, `$gte`, `$lt`, `$lte`, `$in`, `$nin`, `$regex`, `$exists`
- Cursor pagination
- JSONB indexing (PostgreSQL)

### Realtime debugging

Subscribe to LiveQuery events and see exactly what matches. Debug realtime in the dashboard.
Realtime is **Beta** in Core 1.0: best effort, at most once.

### Self-hosted

Your data, your infrastructure. No vendor lock-in. Deploy on your own servers.

### Open source

Apache-2.0 licensed. Full control. Contribute and extend.

## When to use Mozia

- You need a **self-hosted** backend
- You want **realtime** + **DevTools** out of the box
- You prefer **Parse-style** queries over raw SQL
- You need **multi-tenancy** (apps, collections, records, ACL)

## Next

[Install Mozia](/getting-started/installation) and try it yourself.
