# CLI command reference

::: info Version
This reference describes `mozia-cli` **0.7.0** (`npm install -g mozia-cli@0.7.0`), which adds
**OSS Functions Runtime management** for Mozia Core 1.6.0 (`mozia function …`, BETA), on top of the
0.5.0 lifecycle-hook commands (`mozia lifecycle-hook …`), the 0.4.0 webhook commands and the 0.3.0
push commands (`mozia push …`). The older 0.2.0 lacks the push
commands; 0.1.0 also lacks `keys`, `collections permissions` and the one-time keys of a new app.
:::

Reference for every `mozia` command. For installation and a first walk-through, start with
[CLI](/sdks/cli).

## Authentication

### login

Sign in with a dashboard account and store the token locally.

```bash
mozia login
mozia login --server https://your-mozia-server.com --email you@example.com
printf '%s\n' "$MOZIA_PASSWORD" | mozia login --server https://your-mozia-server.com \
  --email ci@example.com --password-stdin
```

| Option | Description |
|--------|-------------|
| `-s, --server <url>` | Server URL. Default: the stored server, otherwise `http://localhost:8000` |
| `-e, --email <email>` | Email (or `MOZIA_EMAIL`; prompted on a terminal if missing) |
| `--password-stdin` | Read the password from line 1 of standard input, and a two-factor code from line 2 |
| `-p, --password <password>` | Password. Visible to other processes; prefer `--password-stdin` or `MOZIA_PASSWORD` |
| `--recovery-code` | Use a two-factor recovery code instead of a 6-digit code |

- **Two-factor authentication:** on a terminal, mozia asks for the 6-digit code (masked); press
  Enter to use a recovery code. In scripts, put the code on line 2 of standard input. Codes are
  never command-line arguments and are never printed.
- **Expiry:** Mozia Core 1.0.0 and later issue CLI tokens with an expiry (30 days by default).
  mozia prints it at login and in `config show`. A `401` prints `Your login expired or was
  revoked. Run: mozia login`.
- **Storage:** `~/.mozia/config.json` (`%USERPROFILE%\.mozia\config.json` on Windows); the
  directory is `0700` and the file `0600` on macOS and Linux.

### logout

```bash
mozia logout
```

Asks the server to revoke the token (`DELETE /api/cli/token`), then removes it from this
machine, and says which happened. If the server cannot be reached, or an older server has no
revoke endpoint, the token is still removed locally and mozia says it was **not** revoked on the
server.

---

## Configuration

### config show

Display current configuration (token is masked).

```bash
mozia config show
```

### config set-server

Set the Mozia server URL.

```bash
mozia config set-server https://your-mozia-server.com
```

---

## Apps

### apps create

Create a new app. Use `--template` to seed common collection layouts.

```bash
mozia apps create --name "My Blog"
mozia apps create --name "My Blog" --template blog
mozia apps create --name "Team Chat" --template chat --description "Internal chat backend"
```

| Option | Description |
|--------|-------------|
| `-n, --name <name>` | App name (required) |
| `-d, --description <desc>` | Optional app description |
| `-t, --template <template>` | Template preset: `blank` (default), `blog`, `chat`, `ecommerce`, `social` |
| `--with-server-key` | Also issue a secret server key (`rest_api_key`); it is shown once |

A new app comes with one public **client key**, and with a server key only if you pass
`--with-server-key`. **Each value is printed once**, before any template collection is created:
values go to stdout, one per line, notes to stderr, so `mozia apps create … > keys.txt` captures
only the values. A lost key cannot be recovered; rotate it in the Dashboard.

### apps list

List apps you have access to.

```bash
mozia apps list
mozia apps list --limit 10 --skip 0
```

| Option | Description |
|--------|-------------|
| `-l, --limit <n>` | Max apps to return (default: 20) |
| `-s, --skip <n>` | Pagination offset (default: 0) |

---

## Collections

### collections list

List collections in an app.

```bash
mozia collections list --app 1
mozia collections list --app 1 --limit 10 --skip 0
```

| Option | Description |
|--------|-------------|
| `-a, --app <id>` | App ID (required) |
| `-l, --limit <n>` | Max collections to return (default: 20) |
| `-s, --skip <n>` | Pagination offset (default: 0) |

### collections create

Create a new collection in an app.

```bash
mozia collections create --app 1 --name posts
mozia collections create --app 1 --name products --description "Product catalog"
```

| Option | Description |
|--------|-------------|
| `-a, --app <id>` | App ID (required) |
| `-n, --name <name>` | Collection name (required) |
| `-d, --description <desc>` | Optional description |

---

### collections permissions

Show or change which callers may reach a collection's records.

```bash
# show current state
mozia collections permissions --app 1 --collection 1

# signed-in app users
mozia collections permissions --app 1 --collection 1 --app-user create,read

# anyone holding a public app key (prompts for confirmation; -y to skip)
mozia collections permissions --app 1 --collection 1 --public-read

# close it again
mozia collections permissions --app 1 --collection 1 --revoke-app-user --revoke-public
```

| Option | Description |
|--------|-------------|
| `-a, --app <id>` | App ID (required) |
| `-c, --collection <id>` | Collection ID (required) |
| `--app-user <actions>` | Grant signed-in users these actions: `create`, `read`, `update`, `delete` |
| `--public-read` | Let any holder of a public app key read this collection's records that have no `read` grant (never a record an app user created) |
| `--revoke-app-user` | Remove all app-user access |
| `--revoke-public` | Remove public app-key access |
| `-y, --yes` | Skip the `--public-read` confirmation |

Nothing is granted by default and there is no backfill, so after upgrading an existing deployment
every collection is closed until you open it. Public keys can never be granted write access — the
server rejects it rather than ignoring it.

## Keys

### keys list

List keys for an app.

```bash
mozia keys list --app 1
mozia keys list --app 1 --include-revoked
```

| Option | Description |
|--------|-------------|
| `-a, --app <id>` | App ID (required) |
| `-l, --limit <n>` | Max keys to return (default: 20) |
| `-s, --skip <n>` | Pagination offset (default: 0) |
| `--include-revoked` | Include revoked keys |

### keys create

Create a new key for an app.

```bash
mozia keys create --app 1 --type rest_api_key
mozia keys create --app 1 --type client_key
mozia keys create --app 1 --type read --expires-at 2026-12-31T23:59:59Z
```

| Option | Description |
|--------|-------------|
| `-a, --app <id>` | App ID (required) |
| `-t, --type <type>` | Key type (default: `rest_api_key`) |
| `-n, --name <name>` | Key name (older servers name it after the type) |
| `-e, --expires-at <datetime>` | Optional expiry timestamp, for example `2026-12-31T23:59:59Z` |
| `--scope <scope...>` | Optional scopes |

::: warning The default mints a secret key
`--type` defaults to `rest_api_key`, which is a **server-side** credential with write access to
every record in the app. Pass `--type javascript_key` (or `client_key` / `dotnet_key`) for anything
that will run in a browser or a mobile app. See [Authentication](/guide/authentication).
:::

Common key types:

| Type | Where it runs |
|---|---|
| `javascript_key`, `client_key`, `dotnet_key` | client applications — safe to ship |
| `rest_api_key`, `master_key`, `webhook_key`, `file_key` | your own backend only |
| `read`, `write`, `admin` | dashboard API keys |

---

## Records

### records create

Create a record in a collection.

```bash
mozia records create --app 1 --collection 1 --data '{"title":"Hello Mozia","body":"First post"}'
```

| Option | Description |
|--------|-------------|
| `-a, --app <id>` | App ID (required) |
| `-c, --collection <id>` | Collection ID (required) |
| `-d, --data <json>` | Record data as a JSON object (required) |

### records query

Query records in a collection.

```bash
mozia records query --app 1 --collection 1
mozia records query --app 1 --collection 1 --limit 20
mozia records query --app 1 --collection 1 --where '{"status":"published"}'
mozia records query --app 1 --collection 1 --cursor abc123
```

| Option | Description |
|--------|-------------|
| `-a, --app <id>` | App ID (required) |
| `-c, --collection <id>` | Collection ID (required) |
| `-l, --limit <n>` | Max records (default: 10) |
| `-s, --skip <n>` | Pagination offset (default: 0) |
| `-w, --where <json>` | Where clause (Parse-style JSON) |
| `-o, --order <order>` | Order string (for example `-created_at`) |
| `--cursor <cursor>` | Cursor for pagination |
| `--cursor-direction <direction>` | Cursor direction: `after` or `before` |
| `--include-total <value>` | Include total count: `true` or `false` |

**Where clause examples:**

- `'{"status":"published"}'` — equals
- `'{"likes":{"$gt":10}}'` — greater than
- `'{"tags":{"$in":["news","featured"]}}'` — in array

---

## Push notifications

Push management requires **Mozia Core 1.3.0**. Against Core 1.0–1.2 these commands reach the server
with your dashboard token, Core answers `501 PUSH_UNAVAILABLE`, and the command exits `1`.

::: warning Push is BETA / experimental
Real-device APNs/FCM delivery has **not** been independently verified. `provider_accepted` means the
provider accepted the request, not that the device received the notification; duplicate delivery is
possible and there is no exactly-once guarantee. Push is **disabled by default** (no enabled provider
→ `501 PUSH_UNAVAILABLE`) and is not production-stable.
:::

Provider credentials (an FCM service-account JSON, an APNs `.p8` signing key) are **write-only** and
are read **only from a file or STDIN** — never a command-line argument, never printed back.

### push providers list

```bash
mozia push providers list --app 1
```

| Option | Description |
|--------|-------------|
| `-a, --app <id>` | App ID (required) |

Lists configured providers (safe metadata only; never credentials).

### push providers inspect

```bash
mozia push providers inspect --app 1 --id 2
```

| Option | Description |
|--------|-------------|
| `-a, --app <id>` | App ID (required) |
| `-i, --id <config>` | Provider configuration ID (required) |

### push providers configure fcm / apns

```bash
# FCM (Android) — credentials from a service-account JSON file or STDIN
mozia push providers configure fcm --app 1 --credentials-file ./service-account.json
cat service-account.json | mozia push providers configure fcm --app 1 --credentials-stdin --enabled true

# APNs (iOS) — the .p8 signing key from a file or STDIN
mozia push providers configure apns --app 1 --team-id TEAMID --key-id KEYID \
  --bundle-id com.example.app --key-file ./AuthKey.p8 --environment production
```

**`configure fcm`**

| Option | Description |
|--------|-------------|
| `-a, --app <id>` | App ID (required) |
| `--project-id <id>` | FCM project id (or read from `project_id` in the credentials JSON) |
| `--environment <env>` | `sandbox` or `production` |
| `--enabled <bool>` | Set `enabled` to `true` or `false` on write |
| `--credentials-file <path>` | Path to the service-account JSON (with `client_email` and `private_key`) |
| `--credentials-stdin` | Read the service-account JSON from standard input |

**`configure apns`**

| Option | Description |
|--------|-------------|
| `-a, --app <id>` | App ID (required) |
| `--team-id <id>` | Apple team id (required) |
| `--key-id <id>` | APNs auth key id (required) |
| `--bundle-id <id>` | App bundle id (required) |
| `--environment <env>` | `sandbox` or `production` |
| `--enabled <bool>` | Set `enabled` to `true` or `false` on write |
| `--key-file <path>` | Path to the `.p8` signing key |
| `--key-stdin` | Read the `.p8` signing key from standard input |

### push providers rotate fcm / apns

Re-send new credentials for an existing provider; the server versions them. Same options as
`configure fcm` / `configure apns`.

```bash
mozia push providers rotate fcm --app 1 --credentials-file ./new-service-account.json
```

### push providers validate / enable / disable / remove

```bash
mozia push providers validate --app 1 --id 2   # validate against the provider
mozia push providers enable   --app 1 --id 2
mozia push providers disable  --app 1 --id 2
mozia push providers remove   --app 1 --id 2
```

| Option | Description |
|--------|-------------|
| `-a, --app <id>` | App ID (required) |
| `-i, --id <config>` | Provider configuration ID (required) |

### push send

Send now, or schedule with `--schedule-at`. Targets are explicit; `--broadcast` must be passed to
reach every registered installation.

```bash
mozia push send --app 1 --title "Hello" --body "World" --app-users 10,11
mozia push send --app 1 --title "Sale" --body "Today only" --broadcast \
  --schedule-at 2026-12-25T09:00:00+02:00 --idempotency-key winter-sale-1
```

| Option | Description |
|--------|-------------|
| `-a, --app <id>` | App ID (required) |
| `-t, --title <title>` | Notification title (required) |
| `-b, --body <body>` | Notification body (required) |
| `-d, --data <json>` | Custom data payload (JSON object) |
| `--installations <ids>` | Target installation IDs (comma-separated) |
| `--app-users <ids>` | Target app-user IDs (comma-separated) |
| `--users <ids>` | Target app-user IDs (comma-separated; legacy alias of `--app-users`) |
| `--channels <names>` | Target channel names (comma-separated) |
| `--broadcast` | Send to every registered installation (must be explicit) |
| `--idempotency-key <key>` | A repeat with the same key is not re-sent |
| `--schedule-at <iso8601>` | Schedule for a timezone-aware ISO-8601 instant |

`provider_accepted` in the response is provider acceptance, not confirmed device delivery.

### push notifications list / get / cancel / retry

```bash
mozia push notifications list   --app 1 --limit 20 --skip 0
mozia push notifications get    --app 1 --id 42    # includes delivery status counts
mozia push notifications cancel --app 1 --id 42    # a scheduled/in-flight one; a sent one may not cancel
mozia push notifications retry  --app 1 --id 42    # retry the eligible failed outcomes
```

| Option | Description |
|--------|-------------|
| `-a, --app <id>` | App ID (required) |
| `-i, --id <id>` | Notification ID (required for `get`, `cancel`, `retry`) |
| `-l, --limit <n>` | `list` only: max to return (default: 20) |
| `-s, --skip <n>` | `list` only: pagination offset (default: 0) |

---

## Not provided by Mozia Core

Cloud Code (Functions) is not part of Mozia Core. The command remains for servers that provide it;
against Mozia Core it reaches the server with your dashboard token, Core refuses, and the command
exits `1` with Core's message. See [Not included](/guide/not-included).

### functions deploy

Core answers **`503 CLOUD_CODE_DISABLED`**; nothing is stored.

| Option | Description |
|--------|-------------|
| `-a, --app <id>` | App ID (required) |
| `-p, --path <dir>` | Functions folder (default `./functions`) |

---

## Configuration and environment

| Setting | Meaning |
|---|---|
| `MOZIA_CONFIG_DIR` | Use this directory instead of `~/.mozia` |
| `MOZIA_EMAIL`, `MOZIA_PASSWORD` | Credentials for `mozia login` without a terminal |
| `MOZIA_TIMEOUT_MS` | Request timeout (default `30000`) |
| `MOZIA_DEBUG` | Print the (redacted) stack of an unexpected error |

## Exit codes

| Code | Meaning |
|---|---|
| `0` | Done |
| `1` | Refused by the server (any HTTP error), or invalid input refused before anything was sent |
| `3` | The server could not be reached |
| `4` | The token could not be stored or read safely |

---

## Help

```bash
mozia --help
mozia apps --help
mozia records query --help
```

---

## Backend requirement

The CLI uses the Mozia API. Your server must expose:

- `POST /api/cli/token` and `DELETE /api/cli/token`, for `mozia login` and `mozia logout`
- The app-management and app-scoped routes (apps, collections, keys, records)

0.5.0 is written for Mozia Core 1.5.0; its `keys` and app one-time-key behavior need Core 1.1.0+,
its `push …` commands need Core 1.3.0 (older servers answer `501 PUSH_UNAVAILABLE`), its
`webhook …` commands need Core 1.4.0, and its `lifecycle-hook …` commands need Core 1.5.0. An older
server that returns no one-time keys makes mozia print how to create one. See
[Deployment](/guide/deployment).
