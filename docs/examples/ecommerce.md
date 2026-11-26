# E-commerce with Mozia

::: info Before you run this
- `mozia` here is a **session client**: sign the user in and use
  `mozia.withSession(session_token)`. A public key alone cannot write (403).
- Open each collection to app users first (`mozia collections permissions … --app-user`),
  or every call returns 404.
- A record an app user creates is readable and writable **only by its creator** unless the
  create call sets an `acl`. For data others must see, pass
  `{ acl: { read: { public: true } } }` (or list readers in `acl.read.app_users`) as the
  fourth argument of `records.create` ([Concepts](/guide/concepts#record-and-field-acls)).
- `*Id` values are numeric collection ids; `livequery.subscribe` takes the collection
  name. Realtime is **Beta** and needs `reverbKey`, `reverbHost`, `reverbPort` and
  `reverbSecure` in the client config.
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
