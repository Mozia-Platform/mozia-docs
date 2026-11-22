# Android SDK

> **Mozia** — Official Kotlin SDK for Android. Candidate **0.2.0**, not yet released.

## Installation

::: warning Not installable yet
No artifact is published on Maven Central or any other repository, and the Maven
coordinates are **provisional** (group `io.mozia`, artifact `mozia-android`) until the
owner confirms them. Once an artifact is published:
:::

```kotlin
dependencies {
    implementation("io.mozia:mozia-android:<published version>")
}
```

## Quick start

```kotlin
import io.mozia.sdk.*
import kotlinx.coroutines.*

val mozia = Mozia(MoziaConfig(
    serverURL = "https://your-mozia-server.com",
    appKey = "your-public-client-key" // javascript_key / client_key — never a secret key
))

// Auth
GlobalScope.launch {
    val auth = mozia.auth.login(1, LoginParams(email = "user@example.com", password = "correct-horse-battery"))
    val client = mozia.withSession(auth.data.sessionToken)

    // Records
    val records = client.records.query(1, 1, QueryParams(where = mapOf("status" to "active"), limit = 10))
    client.records.create(1, 1, mapOf("title" to "Hello"))
    client.records.patch(1, 1, 1, mapOf("status" to "archived"))

    // Files
    client.files.upload(1, java.io.File("path/to/photo.jpg"), "photo.jpg")
}
```

## App ID

Use the app's **numeric id**. Core 1.0 does not resolve apps by slug.

## API overview

- **auth** — signup, login, logout, me, withSession
- **records** — query, get, create, update, patch, delete
- **files** — list, upload, uploadBytes, getUrl, delete
- **livequery** (Beta) — a socket client is implemented in the 0.2.0 candidate, not yet released; see [Realtime](/sdk/android/realtime)
- **push**, **functions** — deprecated; fail locally with `CLIENT_UNSUPPORTED` and send no request (Core 1.0 serves them only to a server key)

## Requirements

- Android minSdk 24
- Kotlin 1.9+
- Kotlin Coroutines

## Repository

[https://github.com/Mozia-Platform/mozia-android](https://github.com/Mozia-Platform/mozia-android)
