# Cloud Code

Server-side logic: functions and hooks.

## Functions

Named functions you invoke from the client:

```ts
await mozia.functions.invoke(appId, 'sendEmail', { email, subject });
```

Define in dashboard. Stored as PHP code in the database.

## Hooks

Automatic triggers on record lifecycle:

| Hook | When | Can modify |
|------|------|------------|
| beforeSave | Before create/update | Yes |
| afterSave | After create/update | No |
| beforeDelete | Before delete | No |
| afterDelete | After delete | No |

## Use cases

- Validation (beforeSave)
- Side effects (afterSave: send email, update analytics)
- Enrichment (beforeSave: set timestamps)
- Cleanup (afterDelete: remove related data)

## Deployment

Currently: edit in dashboard. Future: `mozia functions deploy` from Git.
