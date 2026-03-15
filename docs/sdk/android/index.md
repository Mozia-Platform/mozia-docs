# Android SDK

> **Mozia** — Official Kotlin SDK for Android.

## Installation

Add to your app's `build.gradle.kts`:

```kotlin
dependencies {
    implementation("io.mozia:android:0.1.0")  // when published
    // Or for local: implementation(project(":mozia-android"))
}
```

## Quick start

```kotlin
import io.mozia.sdk.*
import kotlinx.coroutines.*

val mozia = Mozia(MoziaConfig(
    serverURL = "https://your-mozia-server.com",
    appKey = "your-app-key"
))

// Auth
GlobalScope.launch {
    val auth = mozia.auth.login(1, LoginParams(email = "user@example.com", password = "secret"))
    val client = mozia.withSession(auth.data.sessionToken)

    // Records
    val records = client.records.query(1, 1, QueryParams(where = mapOf("status" to "active"), limit = 10))
    client.records.create(1, 1, mapOf("title" to "Hello"))
    client.records.patch(1, 1, 1, mapOf("status" to "archived"))

    // Files
    client.files.upload(1, java.io.File("path/to/photo.jpg"), "photo.jpg")

    // Push
    client.push.send(1, PushPayload(title = "Hi", body = "Hello!"))
    client.push.register(1, deviceToken = "fcm-token", deviceType = "android")

    // Cloud Functions
    client.functions.invoke(1, "myFunction", mapOf("foo" to "bar"))
}
```

## App ID

Use `Int` or `String` as app ID:

```kotlin
mozia.auth.login(1, params)           // numeric
mozia.auth.login("my-app", params)    // slug
```

## API overview

- **auth** — signup, login, logout, me, withSession
- **records** — query, get, create, update, patch, delete
- **files** — list, upload, uploadBytes, getUrl, delete
- **push** — send, register
- **functions** — invoke
- **livequery** — subscribe (REST subscription; WebSocket events require custom implementation)

## Requirements

- Android minSdk 24
- Kotlin 1.9+
- Kotlin Coroutines

## Repository

[https://github.com/Mozia-Platform/mozia-android](https://github.com/Mozia-Platform/mozia-android)
