# Query Analyzer

View SQL execution plans for your queries.

## What it does

- Run a query
- See the generated SQL
- View EXPLAIN output (index usage, scan type)

## When to use

- Optimize slow queries
- Verify indexes are used
- Understand query performance

## Workflow

1. Open Query Analyzer
2. Enter or build a query
3. Run EXPLAIN
4. Review plan (Seq Scan vs Index Scan, etc.)
5. Add indexes if needed (via migrations)
