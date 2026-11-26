# Time Travel

Browse a record's version history.

1. Choose a collection and a record.
2. Move along the timeline of its versions (`GET /api/apps/{app}/devtools/record-versions`).
3. For an update, the **changed fields** are shown side by side.

Time Travel is **read-only**: it shows past states but does not restore them. To bring back an
earlier value, write it again through the API. Version history is kept; Mozia Core never
prunes it ([Operations](/guide/operations#retention)).
