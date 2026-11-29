# Event system

Mozia Core uses Laravel's event system to keep side effects out of the request path. The
wiring lives in `App\Providers\AppServiceProvider`.

## Events and listeners

| Event | Listener | Does |
| --- | --- | --- |
| `RecordCreated`, `RecordUpdated`, `RecordDeleted` | `RealtimeEventBroadcaster` | Queues realtime delivery to matching subscriptions (after the write commits) |
| `RecordCreated`, `RecordUpdated`, `RecordDeleted` | `InvalidateRecordCache` | Clears cached record reads |
| `RecordCreated`, `RecordUpdated`, `RecordDeleted` | `RecordVersionHistory` | Saves a version snapshot (queued) |
| `CollectionCreated` | `CreateCollectionPartition` | Creates the collection's records partition (queued, retried) |
| any `MoziaEvent` | `TrackEventAnalytics` | Records analytics events (queued) |

Cloud Code hooks (`beforeSave`/`afterSave`) are **not** run: Cloud Code is not part of Mozia
Core 1.1, and creating, activating or invoking functions answers `503 CLOUD_CODE_DISABLED`.
A hook left active by an earlier release is not skipped either: writes to its collection
fail with `503 CLOUD_CODE_DISABLED` until the hook is deactivated.

## Dispatch

Domain events are dispatched from the services. Queued listeners run on the `default`
queue; realtime delivery runs on the `realtime` queue
([Operations](/guide/operations#workers-and-scheduler)).

## Extending

Register additional listeners in a service provider, or ship them in a plugin
([Plugin system](/architecture/plugin-system)). Listeners you add are outside the tested
contract of a release.
