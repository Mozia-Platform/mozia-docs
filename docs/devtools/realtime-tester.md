# Realtime Tester

Open a live subscription from the dashboard and watch its events.

1. Choose a collection and, optionally, `where` conditions (JSON).
2. Subscribe.
3. Create, update or delete records (from another tab, the API or an SDK) and watch
   `record.created`, `record.updated`, `record.deleted` and `record.removed` arrive.

It needs a realtime transport, like any subscription; without one the subscription is refused
with `503 REALTIME_UNAVAILABLE`. Realtime is **Beta** ([Realtime](/guide/realtime)).
