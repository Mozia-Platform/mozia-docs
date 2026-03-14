# Cloud Functions

Invoke server-side functions and use hooks.

## Invoke function

```ts
const result = await mozia.functions.invoke(appId, 'sendEmail', {
  email: 'user@example.com',
  subject: 'Welcome',
});
```

## Hooks

Hooks run automatically when records change. Define them in the dashboard.

| Hook | When |
|------|------|
| `beforeSave` | Before create/update |
| `afterSave` | After create/update |
| `beforeDelete` | Before delete |
| `afterDelete` | After delete |

Hooks receive the record and can modify it (beforeSave) or trigger side effects.

## Example: beforeSave

```php
// In your cloud function (PHP)
if ($record->data['status'] === 'published') {
  $record->data['published_at'] = now()->toISOString();
}
```

## Example: afterSave

```php
// Send notification when record is created
if ($action === 'create') {
  // dispatch job, call external API, etc.
}
```

## Managing functions

Create and edit functions via the dashboard or REST API. See [Cloud Code](/platform/cloud-code) and [API Functions](/api/functions).
