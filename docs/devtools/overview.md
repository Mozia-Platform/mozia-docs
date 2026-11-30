# DevTools

Debugging tools built into the dashboard, one set per app.

::: warning Off by default
DevTools are **off** unless `MOZIA_DEVTOOLS_ENABLED=true`. While off, every DevTools page and
API route answers `404` (`DEVTOOLS_DISABLED`). When on, each route still needs the app permission
`devtools.read` (replaying a request: `devtools.replay`), and `mozia:deployment-check` warns if
DevTools are on in production. Leave them off on a production installation.
:::

::: info Access to DevTools data (since Core 1.1.2)
No key type reaches DevTools; they are for Dashboard members only. Record diagnostics also
need `records.read`, and the event log also needs `analytics.read`. The request log, the API
Debugger and replay show method, endpoint, status, duration, client address and redacted
headers to every `devtools.read` holder, but the stored **request and response bodies only
to a reader who may manage the app's master keys**: the app's owner, a member of the system
Admin role that still grants `keys.manage`, and super admins. Everyone else, a member of a
custom role with `keys.manage` included, gets `null` bodies and `bodies_withheld: true`.
`keys.manage` without `devtools.read` gets `403`. The `api-logs` `limit` is clamped to
1–200 (default 100).

Core 1.1.x does not include team membership management; an app is managed by its owner and
platform super admins. These role rules apply to member records if they exist (for example,
created directly in the database), and are enforced as described. The system Admin role is
recognised by its slug `admin`: renaming that slug removes these rights from its members
(the check fails closed), while the owner keeps them.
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
