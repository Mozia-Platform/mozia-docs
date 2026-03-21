# Introduction

Mozia is an **open-source Backend-as-a-Service (MBaaS)** platform. See [Why Mozia](/introduction/why-mozia) for a comparison with Firebase, Supabase, and Parse. Think Firebase, Supabase, or Parse Server—but self-hosted and built for developers who want full control.

## What is Mozia?

Mozia provides:

- **Dynamic databases** — Collections and records with flexible schemas
- **REST APIs** — Auto-generated, app-scoped endpoints
- **Realtime subscriptions** — LiveQuery subscription registry and broadcast hooks
- **Authentication** — App users, sessions, and API keys
- **Push notifications** — FCM and APNS
- **Cloud functions** — Server-side logic and hooks
- **File storage** — Upload and serve files
- **Plugin marketplace** — Search, rate limit, analytics, payments plugins
- **DevTools** — Built-in debugging in the dashboard

## Who is it for?

- **Indie developers** building apps quickly
- **Teams** who want a self-hosted backend
- **Enterprises** needing data sovereignty and custom logic

## How it works

1. **Install** Mozia (Laravel + PostgreSQL + Redis)
2. **Create an app** in the dashboard
3. **Define collections** (or use the API)
4. **Use the SDK** or REST API to read/write data
5. **Subscribe** to realtime changes with LiveQuery

## Tech stack

- **Backend:** Laravel 12, PostgreSQL, Redis
- **Realtime:** Subscription manager + broadcast events; websocket delivery requires an optional compatible broadcaster
- **SDKs:** `@mozia/js` (JavaScript/TypeScript), mozia-ios (Swift), mozia-android (Kotlin)

## Next steps

[Install Mozia locally](/getting-started/installation) and create your first app.
