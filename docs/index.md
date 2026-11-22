---
layout: home

hero:
  name: Mozia
  text: Open-source backend platform
  tagline: Open source Firebase alternative. Self-hosted backend platform with realtime APIs and powerful developer debugging tools built in.
  image:
    src: /icon.png
    alt: Mozia
  actions:
    - theme: brand
      text: Get Started
      link: /getting-started/quick-start
    - theme: alt
      text: GitHub Repository
      link: https://github.com/Mozia-Platform/mozia-core
    - theme: alt
      text: JavaScript SDK
      link: /sdk/javascript
    - theme: alt
      text: iOS / Android
      link: /sdk/installation
    - theme: alt
      text: Core 1.0 at a glance
      link: /core-1-0

features:
  - icon: 🗄️
    title: Dynamic Collections & Records
    details: Schema-flexible collections with JSONB storage. Create, query, and update records with Parse-style operators.
  - icon: ⚡
    title: Parse-style Query Engine
    details: Rich query operators ($gt, $in, $regex), cursor pagination, and JSONB indexing for fast queries.
  - icon: 📡
    title: Realtime Subscriptions (Beta)
    details: LiveQuery over a Pusher-protocol transport such as Laravel Reverb. Best effort, at most once.
  - icon: 📁
    title: File Storage
    details: Upload, download and delete files up to 50 MiB, on local disk or S3-compatible storage.
  - icon: 🔌
    title: Plugins
    details: Search (Beta, substring match), per-app rate limit and analytics export. Enable and configure per app.
  - icon: 🛠️
    title: Developer DevTools
    details: Query Playground, API Debugger, Realtime Tester, Event Inspector, Time Travel, and more. Off by default; opt in with MOZIA_DEVTOOLS_ENABLED.
---
