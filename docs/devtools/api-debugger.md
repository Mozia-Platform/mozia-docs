# API Debugger

Inspect recent API requests and replay one.

- The list comes from the request log (`GET /api/apps/{app}/devtools/api-logs`).
- Open a request to see its details.
- **Replay** sends it again (`POST /api/apps/{app}/devtools/replay`) and shows the new response.
  Replaying needs the `devtools.replay` permission.

In Core 1.1.2 (not yet released) the request and response bodies are shown only to readers
who may manage the app's master keys; see [DevTools](/devtools/overview).

Use it to reproduce a `4xx` or `5xx` while you develop. Request logs are kept until retention
prunes them ([Operations](/guide/operations#retention)).
