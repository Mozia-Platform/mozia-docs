# CLI Commands

Planned command reference for `mozia-cli`.

## Auth

| Command | Description |
|---------|-------------|
| `mozia login` | Authenticate (API key or dashboard token) |
| `mozia logout` | Clear credentials |

## Apps

| Command | Description |
|---------|-------------|
| `mozia apps list` | List apps |
| `mozia apps create <name>` | Create app |

## Collections

| Command | Description |
|---------|-------------|
| `mozia collections list` | List collections |
| `mozia collections create <name>` | Create collection |

## Records

| Command | Description |
|---------|-------------|
| `mozia records query <collection>` | Query records (with --where, --limit) |
| `mozia records get <collection> <id>` | Get single record |

## Push

| Command | Description |
|---------|-------------|
| `mozia push send --title "X" --body "Y"` | Send push notification |

## Functions (future)

| Command | Description |
|---------|-------------|
| `mozia functions deploy` | Deploy from local `functions/` folder |

---

*CLI is planned. Use REST API or dashboard for now.*
