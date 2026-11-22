# Introduction

Mozia is an **open-source Backend-as-a-Service (MBaaS)** platform. See [Why Mozia](/introduction/why-mozia) for a comparison with Firebase, Supabase, and Parse. Think Firebase, Supabase, or Parse Server—but self-hosted and built for developers who want full control.

## What is Mozia?

Mozia provides:

- **Dynamic databases** — Collections and records with flexible schemas
- **REST APIs** — Auto-generated, app-scoped endpoints
- **Realtime subscriptions (Beta)** — LiveQuery over a Pusher-protocol transport such as Laravel Reverb
- **Authentication** — App users, sessions, and API keys
- **File storage** — Upload and serve files (50 MiB per file)
- **Plugins** — Search (Beta, substring match), per-app rate limit, analytics export
- **DevTools** — Built-in debugging in the dashboard, off by default

**Not in Core 1.0:** push notifications (`501 PUSH_UNAVAILABLE`), cloud functions and
hooks (`503 CLOUD_CODE_DISABLED`), payments, and any hosted service. See
[Core 1.0 at a glance](/core-1-0).

## Who is it for?

- **Indie developers** building apps quickly
- **Small teams** who want a self-hosted backend (in Core 1.0 each app has one dashboard operator plus platform administrators)
- **Enterprises** needing data sovereignty and custom logic

## How it works

1. **Install** Mozia (Laravel + PostgreSQL 16 + Redis), self-hosted
2. **Create an app** in the dashboard
3. **Define collections** (or use the API)
4. **Use the SDK** or REST API to read/write data
5. **Subscribe** to realtime changes with LiveQuery

## Tech stack

- **Backend:** Laravel 12, PostgreSQL, Redis
- **Realtime:** Subscription manager + broadcast events; websocket delivery requires an optional compatible broadcaster
- **SDKs (unpublished candidates):** `@mozia/js` 0.3.0 (JavaScript/TypeScript), `@mozia/react-native`, `mozia_flutter`, mozia-ios (Swift), mozia-android (Kotlin), all 0.2.0, and the `mozia-cli` 0.2.0. See [SDK Installation](/sdk/installation).

## Next steps

[Install Mozia locally](/getting-started/installation) and create your first app.
