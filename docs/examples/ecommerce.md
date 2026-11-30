# E-commerce with Mozia

::: info Before you run this
- `mozia` here is a **session client**: sign the user in and use
  `mozia.withSession(session_token)`. A public key alone cannot write (403).
- Open each collection to app users first (`mozia collections permissions … --app-user`),
  or every call returns 404.
- A record an app user creates is readable and writable **only by its creator** unless the
  create call sets an `acl`; the calls below send none, so as written nobody else sees
  these records, in queries or in realtime. For data others must see, pass
  `{ acl: { read: { public: true } } }` (every signed-in app user the collection lets read,
  which with open signup means anyone who signs up; not public keys) or list readers in
  `acl.read.app_users`, as the fourth argument of `records.create`
  ([Concepts](/guide/concepts#record-and-field-acls)).
- `*Id` values are numeric collection ids; `livequery.subscribe` takes the collection
  name. Realtime is **Beta** and needs `reverbKey`, `reverbHost`, `reverbPort` and
  `reverbSecure` in the client config.
:::

::: warning Not enforced by Core
This example is a sketch, not a secure design. Fields such as `user_id`, `author_id` and
`created_at` inside `data` are **whatever the client sends**: any app user can claim to be
someone else. Core sets only `created_by`, `created_at` and `updated_at` itself, and does
not show `created_by` to other readers. Do not name a `data` field `created_by`. Core has no
atomic increments or transactions, so concurrent updates to one record can lose writes.
Where authorship, totals or counts must be trusted, write those records from your own
backend ([Trusted backend pattern](/guide/security#trusted-backend-pattern)).
:::

Build an e-commerce backend: products, orders, cart.

## Collections

| Collection | Purpose |
|------------|---------|
| `products` | Product catalog |
| `orders` | Customer orders |
| `order_items` | Line items in orders |

## Schema

**products**

```json
{
  "name": "Widget",
  "price": 29.99,
  "stock": 100,
  "category": "electronics"
}
```

**orders**

```json
{
  "user_id": 1,
  "status": "pending",
  "total": 59.98,
  "created_at": "2024-03-14T12:00:00Z"
}
```

**order_items**

```json
{
  "order_id": 1,
  "product_id": 42,
  "quantity": 2,
  "price": 29.99
}
```

## Query products

```ts
const { data: products } = await mozia.records.query(appId, productsId, {
  where: {
    category: 'electronics',
    stock: { $gt: 0 },
  },
  order: '-created_at',
  limit: 20,
});
```

## Create order

```ts
const { data: order } = await mozia.records.create(appId, ordersId, {
  user_id: userId,
  status: 'pending',
  total: 59.98,
  created_at: new Date().toISOString(),
});

await mozia.records.create(appId, orderItemsId, {
  order_id: order.id,
  product_id: product.id,
  quantity: 2,
  price: product.data.price,
});
```

Written from a client like this, the customer chooses `total`, `price` and `status`, and
the order and its items are separate writes with no transaction and no stock reservation.
Core has no server-only fields or atomic stock updates. Price, total, stock and order status
belong in your own backend, which writes them with a server key
([Trusted backend pattern](/guide/security#trusted-backend-pattern)).

## Update order status

```ts
await mozia.records.patch(appId, ordersId, order.id, {
  status: 'shipped',
});
```

## Realtime inventory (low stock)

```ts
await mozia.livequery.subscribe(
  appId,
  'products',
  { where: { stock: { $lte: 5 } } },
  {
    onEnter: (p) => alertLowStock(p),
    onUpdate: (p) => alertLowStock(p),
  }
);
```
