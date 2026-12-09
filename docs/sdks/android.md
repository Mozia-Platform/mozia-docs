# Android and Kotlin

## Status

**1.2.0**, the version this page describes, ships with Core 1.3.0 and is
**published** on Maven Central as `io.github.mozia-platform:mozia-android`.
It works with Mozia Core 1.0.0 and later; the 1.0.0 line was qualified against Core 1.1.0
(76 unit tests, 11/11 live checks, and a minified (R8) sample app on an Android 16 (API 36)
emulator, 13/13 steps). The 1.1.0 line fixed the record-receipt `NullPointerException`, and
the current 1.2.0 line carries that fix.

The Android SDK's 1.0.0 → 1.1.0 was a minor bump that fixed the record-receipt NPE; it is
source-compatible, so re-resolve dependencies and rebuild to pick up the current version.

## Runtime and platform

| | |
|---|---|
| `minSdk` | 24 |
| `compileSdk` | 34 |
| JVM target | 17 |
| HTTP | OkHttp |
| JSON | Gson |

The API is built on Kotlin coroutines — every call is a `suspend` function.

## Install

From Maven Central:

```kotlin
// settings.gradle.kts: mavenCentral() in dependencyResolutionManagement.repositories
dependencies {
    implementation("io.github.mozia-platform:mozia-android:1.2.0")
}
```

Your app needs `<uses-permission android:name="android.permission.INTERNET" />`; the library
does not declare it. The AAR ships the R8 / ProGuard rules it needs, so a minified app needs
nothing extra. The Kotlin package is `io.mozia.sdk`.

## Initialize

```kotlin
import io.mozia.sdk.Mozia
import io.mozia.sdk.MoziaConfig

val mozia = Mozia(
    MoziaConfig(
        serverURL = "https://your-mozia-server.example",
        appKey = "mz_js_your_public_key",
    )
)
```

Never ship a `rest_api_key` or `master_key` in an APK — it can be read out of the
shipped binary and carries write access to every record in the app.

## Authenticate

```kotlin
val auth = mozia.auth.login(
    appId,
    LoginParams(email = "ada@example.test", password = "correct horse battery staple"),
)

val client = mozia.withSession(auth.data.sessionToken)
```

`SignupParams` requires `name`, `email`, `password` and `passwordConfirmation`
(sent as `password_confirmation`).

## Create and read records

```kotlin
client.records.create(
    appId, collectionId,
    mapOf("title" to "From Android", "done" to false, "priority" to 2),
)

val page = client.records.query(
    appId, collectionId,
    QueryParams(where = mapOf("done" to false), order = "-priority"),
)

page.data.forEach { println(it.data["title"]) }
```

Call these from a coroutine scope — `lifecycleScope` or `viewModelScope`, not the
main thread directly.

A **public key alone returns an empty list** for owner-scoped records.

## Handle errors

```kotlin
try {
    client.records.create(appId, collectionId, mapOf("body" to "no title"))
} catch (e: MoziaError) {
    Log.w("Mozia", "${e.status} ${e.code}: ${e.message}")
}
```

`MoziaError` is an `Exception` carrying `status`, optional `code` and optional field
`errors`.

## Realtime (Beta)

Since 1.1.0 the SDK includes a Pusher-protocol socket client for live queries. It registers the subscription with Core, connects to
your Reverb server and authorises the private channel Core returns. Pass the Reverb
app key, host, port and TLS flag of your deployment explicitly. A deployment without a
transport refuses the subscription with `503 REALTIME_UNAVAILABLE`. See
[Realtime](../guide/realtime) for the delivery guarantees.

## Push and functions

Not available to a client app. Mozia Core serves push only to a server key (where it
answers `501`) and functions only to a dashboard session, and the SDK must never hold
either. Since 1.1.0, `push` and `functions` are deprecated and
fail **locally, without a request**, with `MoziaError` code `CLIENT_UNSUPPORTED` and no
HTTP status.

Registering **this device** for push, however, is a published client capability: use
`Mozia.installations` (and the optional `MoziaPushTokenManager`) with an app-user session.
Push is **Beta** and disabled by default — see [Push — Android SDK](/push/sdk-android).

## Known limitations

- The 1.0.0 line was verified on an API 36 emulator; re-verification of the current 1.2.0
  line against Core 1.3.0 is pending.
  **Physical-device behaviour is not verified.** An emulator
  reaches a host machine's server at `10.0.2.2`, not `localhost`.
- Paginated responses decode into their element type, so typed iteration is safe.

## Full API

See the [API reference](../api/). `Mozia` exposes `auth`, `records`, `files` and
`livequery`. `push` and `functions` remain only for source compatibility and fail
locally with `CLIENT_UNSUPPORTED` (see [Push and functions](#push-and-functions)).
