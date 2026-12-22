---
layout: home
title: Mozia — Your Backend. Your Database. Your Hosting.
titleTemplate: false
hero:
  # The official tagline is the headline, on its own: three sentences of equal
  # weight. The product name lives in the line below and in the navigation.
  text: Your Backend. Your Database. Your Hosting.
  tagline: Mozia is an open-source Backend-as-a-Service you run yourself. Build freely, deploy on your terms.
  image:
    src: /brand/mozia-icon-bg.png
    alt: ''
  actions:
    - theme: brand
      text: Get Started
      link: /guide/quick-start
    - theme: alt
      text: Explore Documentation
      link: /guide/concepts
---

<script setup>
// Current SDK versions come from release-manifest.json via the data loader, so the badges
// below never drift from the manifest. See .vitepress/versions.ts. withBase() applies the
// site base (/docs/) to dynamic links, which VitePress does not rewrite the way it does
// static markdown links.
import { withBase } from 'vitepress'
import { data as v } from './.vitepress/versions.data.ts'
</script>

<div class="mz-lede">

Apps, collections, typed records, app users, API keys and file storage — behind a REST
API on infrastructure you control. No hosted service is required, and none is assumed.

[Quick Start](/guide/quick-start) · [API reference](/api/) · [SDK status](/sdks/)

</div>

## See it

The dashboard that ships with Core: apps, collections, records and keys, with the record
ACL shown on every row.

![The Mozia dashboard's records page for the notes collection of a demo app: three records with their body, done, priority and title fields, each marked with a Restricted ACL badge](/images/records-table.png)

## Build with your stack

<div class="mz-stack">

| Stack | Guide | Verification |
| --- | --- | --- |
| **JavaScript / Node** | [Guide](/frameworks/javascript) | <span class="mz-ok">Executed</span> against a live server |
| **React** | [Guide](/frameworks/react) | <span class="mz-ok">Executed</span> — rendered in a browser |
| **Next.js** | [Guide](/frameworks/nextjs) | <span class="mz-ok">Executed</span> — server-rendered |
| **Vue** | [Guide](/frameworks/vue) | <span class="mz-ok">Executed</span> — rendered in a browser |
| **React Native** | [Guide](/sdks/react-native) | <span class="mz-ok">npm {{ v.versions.reactNative }}</span> |
| **Flutter** | [Guide](/sdks/flutter) | <span class="mz-ok">pub.dev {{ v.versions.flutter }}</span> |
| **Swift / iOS** | [Guide](/sdks/ios) | <span class="mz-ok">SwiftPM {{ v.versions.ios }}</span> |
| **Kotlin / Android** | [Guide](/sdks/android) | <span class="mz-ok">Maven Central {{ v.versions.android }}</span> |
| **REST** | [Reference](/api/) | <span class="mz-ok">Executed</span> — any HTTP client |

</div>

**Executed** means the page's own example was run against a running Mozia Core.
**Compiles** means the page's example was type-checked or built against the real SDK but
not executed by that page. Full detail, including which packages are installable, on
[SDK status](/sdks/).

## How it works

<div class="mz-steps">

1. **Create an app.** It owns your collections, app users, keys and files.
2. **Define a collection.** Name the fields and their types; validation runs on write.
3. **Connect your client.** A public key identifies the app; an app-user session
   authorises reads and writes.
4. **Send a request.** REST, or one of the SDKs.

</div>

### One request, one response

Signed in as an app user, asking for the open notes, highest priority first:

```bash
curl -s -G https://your-mozia-server.example/api/apps/1/collections/1/records \
  --data-urlencode 'where={"done":false}' --data-urlencode 'order=-priority' \
  -H "X-Mozia-App-Key: mz_js_<public key>" \
  -H "X-Mozia-Session-Token: mz_session_<session>" \
  -H 'Accept: application/json'
```

```json
{
  "success": true,
  "data": [
    { "id": 3, "data": { "title": "Ship v1", "done": false, "priority": 3 },
      "acl": { "read": { "app_users": [1] }, "write": { "app_users": [1] } },
      "is_owner": true, "created_by": 1 }
  ],
  "meta": { "limit": 20, "skip": 0, "total": 2, "next_cursor": null, "prev_cursor": null }
}
```

Shortened to one record for length; keys redacted. A first page also carries cursors for
the next and previous page; see [Data](/guide/data#pagination).

## Documentation

- **[Quick Start](/guide/quick-start)** — a clean machine to your first authenticated request
- **[Core concepts](/guide/concepts)** — apps, collections, records, app users, keys
- **[Example: a Notes app](/guide/example-app)** — one model, four front ends
- **[Data](/guide/data)** — filtering, JSON queries, pagination, regex limits
- **[API reference](/api/)** — the endpoints that exist, from the route table
- **[Supported features](/guide/features)** and **[Known limitations](/guide/limitations)** — what Mozia Core does and does not do
- **[Deployment](/guide/deployment)**, **[Operations](/guide/operations)**, **[Backup and restore](/guide/backup-restore)**, **[Security](/guide/security)**
- **[Troubleshooting](/guide/troubleshooting)** — when the list comes back empty
- **[Architecture](/architecture/how-mozia-works)** — how a request flows, events and plugins
- **[DevTools](/devtools/overview)** — query, request, realtime and history debugging in the dashboard
- **[Examples](/examples/blog)** — blog, chat, e-commerce and social backends
- **[CLI](/sdks/cli)** and the **[CLI command reference](/sdks/cli-reference)**

## Current status

These pages describe the current self-hosted **Mozia Core** release and its published client
packages. Everything below is generated from the canonical release manifest, so it never drifts
from what is actually published. The REST API is usable with any HTTP client. **Mozia Cloud** is
not part of this: see [Scope](#scope). For the full picture see
[Release status](/guide/compatibility#release-status), [SDK status](/sdks/) and
[Versions](/guide/compatibility#versions).

### Current published releases

<table>
<thead><tr><th>Component</th><th>Current version</th><th>Registry</th></tr></thead>
<tbody>
<tr><td>Mozia Core</td><td><strong>{{ v.versions.core }}</strong> (tag {{ v.versions.coreTag }})</td><td>GitHub release</td></tr>
<tr v-for="s in v.sdkTable" :key="s.name"><td><a :href="withBase(s.link)">{{ s.name }}</a></td><td>{{ s.version }}</td><td>{{ s.registry }}</td></tr>
</tbody>
</table>

### Feature introduction history

Each feature's **introduced** version is immutable history — the release it first shipped in — and
is independent of the current Core version above.

<table>
<thead><tr><th>Feature</th><th>Introduced</th></tr></thead>
<tbody>
<tr v-for="f in v.features.filter(f => f.introduced)" :key="f.key"><td>{{ f.label }}</td><td>{{ f.introduced }}</td></tr>
</tbody>
</table>

### Feature availability and BETA status

<table>
<thead><tr><th>Feature</th><th>Status</th><th>Notes</th></tr></thead>
<tbody>
<tr v-for="f in v.features" :key="f.key"><td>{{ f.label }}</td><td>{{ f.statusLabel }}</td><td>{{ f.note }}</td></tr>
</tbody>
</table>

### Supported database engines and PHP

Qualified engines: **<span v-for="(d, i) in v.compatibility.databases" :key="d">{{ d }}{{ i < v.compatibility.databases.length - 1 ? ', ' : '' }}</span>**, each on **PHP {{ v.compatibility.php.join(' and ') }}** — see
[Release status](/guide/compatibility#release-status). In-place upgrades are supported from Core
{{ v.compatibility.upgradeFrom }}.

## Scope

Everything here describes **self-hosted Mozia Core**. **Mozia Cloud** — coming soon, a
hosted way to use Mozia; not available yet — is not documented here.
