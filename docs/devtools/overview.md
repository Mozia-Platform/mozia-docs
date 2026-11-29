# DevTools

Debugging tools built into the dashboard, one set per app.

::: warning Off by default
DevTools are **off** unless `MOZIA_DEVTOOLS_ENABLED=true`. While off, every DevTools page and
API route answers `404` (`DEVTOOLS_DISABLED`). When on, each route still needs the app permission
`devtools.read` (replaying a request: `devtools.replay`), and `mozia:deployment-check` warns if
DevTools are on in production. Leave them off on a production installation.
:::

## Tools

| Tool | What it does |
| --- | --- |
| [Query Playground](/devtools/query-playground) | Run a `where` query against a collection and see the result |
| [Query Analyzer](/devtools/query-analyzer) | Show the PostgreSQL `EXPLAIN` plan of a query |
| [API Debugger](/devtools/api-debugger) | Inspect recent API requests and replay one |
| [Realtime Tester](/devtools/realtime-tester) | Open a live subscription and watch its events |
| [Subscription Visualizer](/devtools/subscription-visualizer) | Check whether a record would match a subscription's `where` |
| [Event Inspector](/devtools/event-inspector) | Watch events flowing through the event bus, live |
| [Event Logs](/devtools/event-logs) | See events as they are dispatched |
| [Time Travel](/devtools/time-travel) | Browse a record's version history and what changed; a debugging aid, not an audit trail |

## Access

Open an app in the dashboard and choose **DevTools** in its navigation. The underlying API lives
under `/api/apps/{app}/devtools/` (`record-versions`, `records-by-collection`, `query/explain`,
`api-logs`, `replay`).
