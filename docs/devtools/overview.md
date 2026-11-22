# DevTools Overview

Mozia includes built-in debugging tools in the dashboard.

::: warning Off by default
DevTools are **off** in Core 1.0 unless `MOZIA_DEVTOOLS_ENABLED=true`. While off, every
DevTools page and API route answers `404` (`DEVTOOLS_DISABLED`). When on, each route still
needs the app permission `devtools.read` (replay: `devtools.replay`), and
`mozia:deployment-check` warns if they are on in production.
:::

## Tools

| Tool | Purpose |
|------|---------|
| **Query Playground** | Test queries against collections |
| **Query Analyzer** | View SQL execution plans |
| **API Debugger** | View and replay API requests |
| **Realtime Tester** | Test live subscriptions |
| **Event Inspector** | Monitor platform events |
| **Time Travel** | Record version history |
| **Subscription Visualizer** | See why records match queries |
| **Event Logs** | System event logs |

## When to use

- **Query Playground** — Prototype queries before coding
- **Query Analyzer** — Optimize slow queries
- **API Debugger** — Debug failed requests, replay calls
- **Realtime Tester** — Verify LiveQuery subscriptions
- **Event Inspector** — Trace record/event flow
- **Time Travel** — Inspect and restore record versions
- **Subscription Visualizer** — Understand realtime matching
- **Event Logs** — Audit and troubleshoot

## Access

Open your app in the dashboard → **DevTools** in the sidebar.
