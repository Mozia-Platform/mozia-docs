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

1. Open the app in the dashboard
2. Go to **Settings** → **App Keys**
3. Create a new key (REST API Key or Client Key)
4. Copy the key—you'll use it as `X-Mozia-App-Key`

## Initialize the SDK

```ts
import { Mozia } from '@mozia/js';

const mozia = new Mozia({
  serverURL: 'http://localhost:8000',
  appKey: 'your-app-key',
});

// Use app ID (numeric) for API calls
const appId = 1;
```

## Next step

[Create a collection](/getting-started/create-collection).
