# Create Your First App

An **app** is the top-level container in Mozia. All collections, records, and users belong to an app.

## Via dashboard

1. Log in to the Mozia dashboard
2. Click **Create App**
3. Enter a name (e.g. `My App`)
4. Save

## Via API

```bash
curl -X POST http://localhost:8000/api/apps \
  -H "Authorization: Bearer YOUR_SANCTUM_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name": "My App"}'
```

## Get your App Key

After creating an app:

```bash
# For a browser or mobile client — safe to ship
mozia keys create --app 1 --type javascript_key

# For your own backend only
mozia keys create --app 1 --type rest_api_key
```

Copy the returned key. You'll use it as `X-Mozia-App-Key`.

::: danger Never ship a secret key in a client
`rest_api_key` and the other secret types are server-side credentials with write access to every
record in the app. In a client, use a public key plus an app-user session token — see
[SDK Authentication](/sdk/authentication).
:::

## Open your collections

A new collection is reachable by nobody until you say otherwise — your own backend aside, which
uses a secret key and is unaffected:

```bash
mozia collections permissions --app 1 --collection 1 --app-user create,read,update,delete
```

Add `--public-read` only if the collection's contents belong on a public web page: a client key can
be extracted from any browser bundle or app binary.

## Initialize the SDK

```ts
import { Mozia } from '@mozia/js';

const mozia = new Mozia({
  serverURL: 'http://localhost:8000',
  appKey: 'your-javascript-key',
});

// Use app ID (numeric) for API calls
const appId = 1;
```

## Next step

[Create a collection](/getting-started/create-collection).
