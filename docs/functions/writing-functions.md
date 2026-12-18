# Writing a function

:::warning Functions Runtime is BETA and off by default
The Functions Runtime is a **BETA** subsystem on the **Core 1.6.0** branch (unreleased). It is
**disabled by default** (`MOZIA_FUNCTIONS_AVAILABLE=false`) and **fail-closed**. See the
[Functions Runtime overview](/functions/).
:::

A function is a single **JavaScript** (or TypeScript) entry module that runs on **Deno**, inside a
sandbox, out-of-process. This page describes the contract your code must follow: what it receives,
what it returns, how it logs, and what it is — and is not — allowed to do.

## The handler contract

Your entry module (`main.js` by default) must **default-export** a handler, or export a function
named `handler`. The handler receives two arguments — `input` and `context` — and returns the
result. It may be synchronous or `async`:

```js
// main.js
export default async function (input, context) {
  context.console?.log?.('starting'); // or just console.log — see Logs below
  const name = input?.name ?? 'world';
  return { greeting: `Hello, ${name}`, correlationId: context.correlationId };
}
```

An equivalent named export:

```js
export function handler(input, context) {
  return { ok: true };
}
```

- **`input`** is the JSON value passed to the invocation (`input` in the invoke request body),
  already parsed. It is `{}` when none is supplied.
- The **return value** becomes the invocation `result`. It must be JSON-serialisable and is
  **bounded** — anything larger than `functions.max_output_bytes` (default **256 KiB**) is rejected
  or truncated. Return a compact value, not a large blob.
- Throwing an error (or rejecting) marks the invocation `failed`; the message is captured as a
  **redacted** `error_message`.

## The `context` object

The second argument carries everything Core gives the function about its run:

```js
export default function (input, context) {
  context.env;            // { ...non-secret config } from the function's `env`
  context.secrets;        // { ...decrypted secrets } — treat as sensitive; never log
  context.correlationId;  // uuid tying this invocation to its history row
  context.depth;          // recursion depth (0 for a top-level invocation)
  context.mozia;          // scoped Core client, present only when allow_net is enabled
  return null;
}
```

| Field | What it is |
| --- | --- |
| `env` | The function's non-secret config map (`env`). Also present as environment variables. |
| `secrets` | The function's decrypted [secrets](/functions/managing-functions#secrets). Sensitive — do not return or log them; Core redacts them from output and logs, but don't rely on that. |
| `correlationId` | The invocation's `correlation_id`. Use it as your **idempotency key** — delivery is at-least-once ([Invocation](/functions/invocation)). |
| `depth` | How deep this invocation is in a function→function chain. Bounded by `functions.max_depth`. |
| `mozia` | A pre-authorized client for the **Core API host only**, backed by a short-lived scoped token. Present **only** when the function declares [`allow_net`](/functions/managing-functions#network-and-core-access). Absent otherwise. |

`env` and `secrets` are also exposed to the process as environment variables (only the declared
names), so `Deno.env.get('LOG_LEVEL')` works alongside `context.env.LOG_LEVEL`.

## Logs

Anything your function writes with `console.log`, `console.info`, `console.warn`, or
`console.error` is captured as the invocation's `logs`. Logs are:

- **Bounded** to `functions.max_log_bytes` (default **64 KiB**); beyond that the record is marked
  `truncated`.
- **Secret-redacted** before they are persisted — but you should still never deliberately log a
  secret.

```js
export default function (input, context) {
  console.log('processing', input.id);      // captured
  console.error('validation failed');       // captured
  return { ok: true };
}
```

## What a function may do — and may not

By default a function runs with **no network, no filesystem, and no environment access**. This is
not a limitation to work around; it is the security model ([Security and isolation](/functions/security)).

| Capability | Default | How to enable |
| --- | --- | --- |
| Compute, use `input`, return a `result` | ✅ allowed | — |
| Read `context.env` / `context.secrets` | ✅ allowed | Set env and secrets on the function |
| Network egress | ❌ denied | Only the **Core API host**, and only when [`allow_net`](/functions/managing-functions#network-and-core-access) is set |
| Filesystem read/write | ❌ denied | Not available; use the return value and logs |
| Arbitrary env, subprocesses, FFI, system calls | ❌ denied | Not available |
| Install npm packages at run time | ❌ denied | Vendor dependencies into the revision at deploy time |

### Calling Core from a function

When a function declares `allow_net=true`, it is granted **scoped Core record access** through an
**in-process broker** exposed as `context.mozia` — **not** the network. The call travels over the
sandbox's stdio to Core, which performs it under a non-master, app-scoped identity limited to
`records.read` / `records.write`; the sandbox keeps its network fully denied under every provider.

```js
export default async function (input, context) {
  if (!context.mozia) throw new Error('allow_net (Core access) is not enabled for this function');
  const record = await context.mozia.records.get(input.collection, input.id);
  return { title: record.data.title };
}
```

`context.mozia.records` exposes `list`, `get`, `create`, `update`, `delete` for **your own app's**
records only — tenant isolation, record ACLs and field ACLs are enforced exactly as on the REST API.
**1.6.0 BETA bounds:** records only; `list` is newest-first with `limit`/`skip` (no arbitrary field
filter yet); broker calls are capped per invocation (`functions.max_broker_calls`, default 200). In
1.6.0 `allow_net` grants this broker access, **not** raw internet egress. See
[scoped Core access](/functions/security#secrets-and-scoped-core-access).

## Dependencies: minimal and vendored

The dependency model is deliberately minimal — there is **no `npm install` at run time** because
the sandbox has no network by default. Ship either:

- a **single self-contained module**, or
- your entry module plus **vendored** dependencies captured into the immutable revision artifact at
  [deploy](/functions/managing-functions#revisions) time.

Because a revision is content-addressed by a SHA-256 `digest`, the exact bytes that run are the
exact bytes you deployed — pin and vendor anything you depend on.

## A complete example

```js
// main.js — normalise an order and compute a total. No network, no secrets needed.
export default function (input, context) {
  const items = Array.isArray(input?.items) ? input.items : [];
  if (items.length === 0) {
    console.warn('order has no items');
    return { ok: false, reason: 'empty order' };
  }

  const total = items.reduce((sum, i) => sum + Number(i.price) * Number(i.qty ?? 1), 0);

  return {
    ok: true,
    correlationId: context.correlationId,
    currency: context.env.CURRENCY ?? 'USD',
    total: Math.round(total * 100) / 100,
  };
}
```

## Related

- [Managing functions](/functions/managing-functions) — deploy this module as a revision and activate it
- [Invocation](/functions/invocation) — how `input` arrives and where `result` and `logs` go
- [Security and isolation](/functions/security) — why network and filesystem are denied by default
- [REST API reference](/api/functions)
