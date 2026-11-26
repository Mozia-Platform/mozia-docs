# Query Analyzer

See how PostgreSQL executes a query.

1. Choose a collection and build the query.
2. Run it: the analyzer calls `POST /api/apps/{app}/devtools/query/explain` and shows the
   `EXPLAIN` plan (for example a sequential scan versus an index scan).

Use it to understand a slow query. Mozia Core does not manage custom indexes; any index you add
yourself is outside the tested release.
