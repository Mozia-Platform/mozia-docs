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

### apps list

List apps you have access to.

```bash
mozia apps list
mozia apps list --limit 10 --offset 0
```

| Option | Description |
|--------|-------------|
| `-l, --limit <n>` | Max apps to return (default: 20) |
| `-o, --offset <n>` | Pagination offset (default: 0) |

---

## Collections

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

## Records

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
| `-w, --where <json>` | Where clause (Parse-style JSON) |
| `--cursor <cursor>` | Cursor for pagination |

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
