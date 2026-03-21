# CLI Commands

Reference for all `mozia-cli` commands.

## Authentication

### login

Authenticate with your Mozia server and store the token locally.

```bash
mozia login
mozia login --server https://your-mozia-server.com
mozia login --email user@example.com --password secret
```

| Option | Description |
|--------|-------------|
| `-s, --server <url>` | Mozia server URL (default: `http://localhost:8000`) |
| `-e, --email <email>` | Dashboard user email |
| `-p, --password <password>` | Dashboard user password |

Token is stored in `~/.mozia/config.json`. Use `--email` and `--password` for non-interactive (CI/CD) usage.

### logout

Clear stored credentials.

```bash
mozia logout
```

Removes the token from `~/.mozia/config.json`. Does not revoke the token on the server.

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
| `-t, --template <template>` | Template preset: `blank`, `blog`, `chat`, `ecommerce`, `social` |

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
| `-e, --expires-at <datetime>` | Optional expiry timestamp |
| `--scope <scope...>` | Optional scopes |

Common key types:

- `rest_api_key`
- `client_key`
- `javascript_key`
- `read`
- `write`
- `admin`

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
| `-o, --order <order>` | Order string (for example `-createdAt`) |
| `--cursor <cursor>` | Cursor for pagination |
| `--cursor-direction <direction>` | Cursor direction: `after` or `before` |
| `--include-total <value>` | Include total count: `true` or `false` |

**Where clause examples:**

- `'{"status":"published"}'` — equals
- `'{"likes":{"$gt":10}}'` — greater than
- `'{"tags":{"$in":["news","featured"]}}'` — in array

---

## Push

### push send

Send a push notification.

```bash
mozia push send --app 1 --title "Hello" --body "World"
mozia push send --app 1 --title "Hi" --body "There" --users 1,2,3
mozia push send --app 1 --title "News" --body "Update" --channels news,updates
```

| Option | Description |
|--------|-------------|
| `-a, --app <id>` | App ID (required) |
| `-t, --title <title>` | Notification title (required) |
| `-b, --body <body>` | Notification body (required) |
| `-u, --users <ids>` | Comma-separated user IDs |
| `-C, --channels <channels>` | Comma-separated channel names |

If neither `--users` nor `--channels` is provided, the notification is sent to all installations.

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

- `POST /api/cli/token` — For `mozia login` (email + password → Sanctum token)
- Standard app-scoped routes (apps, collections, records, push)

See [Self-Hosting](/deployment/self-hosting) for server setup.
