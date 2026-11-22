# CLI Installation

The Mozia CLI (`mozia-cli`) provides command-line access to your Mozia platform for developer workflows and CI/CD.

## Install

```bash
npm install -g mozia-cli
```

This installs the published **0.1.0**. The commands documented here are from the
**0.2.0** source, which is not published yet; 0.1.0 has no `keys` or
`collections permissions` commands.

Or run without installing:

```bash
npx mozia-cli --help
```

## Requirements

- Node.js 18+
- A self-hosted Mozia Core server (there is no hosted Mozia service)

## First-time setup

1. **Log in** to your Mozia server:

```bash
mozia login
```

You'll be prompted for:
- **Server URL** — e.g. `http://localhost:8000` or `https://your-mozia-server.com`
- **Email** — Your dashboard user email
- **Password** — Your dashboard user password

2. **Verify** you're connected:

```bash
mozia apps list
```

3. **Create your first app**:

```bash
mozia apps create --name "My Blog" --template blog
```

Supported templates:

- `blank`
- `blog`
- `chat`
- `ecommerce`
- `social`

4. **Create a key for SDK or API access**:

```bash
mozia keys create --app 1 --type rest_api_key
```

## Configuration

Credentials are stored in `~/.mozia/config.json`:

```json
{
  "serverURL": "http://localhost:8000",
  "token": "your-sanctum-token"
}
```

### Environment variables

| Variable | Description |
|----------|-------------|
| `MOZIA_CONFIG_DIR` | Override config directory (default: `~/.mozia`) |

### Non-interactive login

For CI/CD, use flags to avoid prompts:

```bash
mozia login --server https://your-mozia-server.com --email ci@example.com --password $MOZIA_PASSWORD
```

### Logout

```bash
mozia logout
```

### View config

```bash
mozia config show
```

## Next steps

- [Commands reference](/cli/commands) — Full list of available commands
- [Quick Start](/getting-started/quick-start) — Create your first app and record in under 15 minutes
