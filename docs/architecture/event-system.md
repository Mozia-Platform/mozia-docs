# Event System

Mozia uses Laravel's event system for decoupled logic.

## Record events

| Event | When |
|-------|------|
| RecordCreated | After record insert |
| RecordUpdated | After record update |
| RecordDeleted | After record delete |

## Listeners

| Listener | Does |
|----------|------|
| RealtimeEventBroadcaster | Broadcasts to matching subscriptions |
| InvalidateRecordCache | Clears cache |
| RecordVersionHistory | Saves version snapshot |
| CloudCodeService | Runs beforeSave/afterSave hooks |

## Event bus

Domain events (RecordCreated, etc.) are dispatched from services. Listeners run synchronously or via queue.

## Extending

Register listeners in `AppServiceProvider` or use the plugin system.
