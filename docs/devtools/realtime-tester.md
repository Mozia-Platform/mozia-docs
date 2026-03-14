# Realtime Tester

Test LiveQuery subscriptions from the dashboard.

## What it does

- Subscribe to a collection with optional where/order
- See incoming events (record.created, record.updated, record.deleted)
- Unsubscribe when done

## When to use

- Verify realtime is working
- Debug subscription matching
- Test before integrating in your app

## Workflow

1. Open Realtime Tester
2. Select collection
3. Add where filter (optional)
4. Subscribe
5. Create/update/delete records in another tab
6. See events appear in the stream
