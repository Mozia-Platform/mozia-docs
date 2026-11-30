# CLI command reference

::: info Version
This reference describes `mozia-cli` **0.2.0** (`npm install -g mozia-cli@0.2.0`, publishing
at launch with Core 1.2.0; not yet on npm). The older 0.1.0 lacks `keys`,
`collections permissions` and the one-time keys of a new app.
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

## Not provided by Mozia Core

Push delivery and Cloud Code are not part of Mozia Core 1.1. The commands remain for servers that
provide them; against Mozia Core they reach the server with your dashboard token, Core refuses,
and the command exits `1` with Core's message. See [Not included](/guide/not-included).

### push send

Core answers **`501 PUSH_UNAVAILABLE`**; nothing is queued or delivered.

```bash
mozia push send --app 1 --title "Hello" --body "World"
```

| Option | Description |
|--------|-------------|
| `-a, --app <id>` | App ID (required) |
| `-t, --title <title>` | Notification title (required) |
| `-b, --body <body>` | Notification body (required) |
| `-u, --users <ids>` | Comma-separated user IDs |
| `-C, --channels <channels>` | Comma-separated channel names |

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

0.2.0 is written for Mozia Core 1.1.0, which returns a new app's one-time keys; an older server
returns none, and mozia prints how to create one. See [Deployment](/guide/deployment).
