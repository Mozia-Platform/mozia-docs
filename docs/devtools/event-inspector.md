# Event Inspector

Watch events flowing through the event bus as they happen.

Open the inspector, then create, update or delete records: events such as `RecordCreated` and
`RecordUpdated` appear live with their payloads. It listens over the realtime transport (Laravel
Echo), so it needs one configured. See [Event system](/architecture/event-system) for the events
and their listeners.
