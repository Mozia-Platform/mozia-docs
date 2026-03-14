# Query Playground

Test queries against collections without writing code.

## What it does

- Select a collection
- Build a query with where, order, limit
- Run and see results
- Copy query as REST URL or SDK snippet

## When to use

- Prototype queries before integrating
- Verify filter logic
- Share query examples with your team

## Workflow

1. Open Query Playground
2. Select collection (e.g. `posts`)
3. Add where conditions: `{ "likes": { "$gt": 10 } }`
4. Set order: `-created_at`
5. Set limit: 20
6. Run → see results
7. Copy URL or code
