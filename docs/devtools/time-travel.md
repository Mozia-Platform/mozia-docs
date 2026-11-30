# Time Travel

Browse a record's version history.

1. Choose a collection and a record.
2. Move along the timeline of its versions (`GET /api/apps/{app}/devtools/record-versions`).
3. For an update, the **changed fields** are shown side by side.

::: warning Not an audit trail
Version history is a debugging aid, not a record of who changed what:

- Each row names the record's **creator** (`created_by`) as the actor, not the app user, key or
  dashboard account that made the change. A change made with a key or by a collaborator is
  attributed to the creator, or to nobody.
- Rows are written by a **queued** listener after the write. Nothing is recorded until a queue
  worker runs, and because the worker reads the record when it runs, a row can hold a later
  state than the write it describes. The changed fields shown can therefore be wrong.
- It is readable only here, through DevTools, which are **off by default**
  (`MOZIA_DEVTOOLS_ENABLED=false`).
:::

Time Travel is **read-only**: it shows past states but does not restore them. To bring back an
earlier value, write it again through the API. Version history is kept; Mozia Core never
prunes it ([Operations](/guide/operations#retention)).
