---
description: Upload, list and manage files with the Mozia Android SDK 0.2.0 (not yet published).
---

# Files (Android)

::: info Not yet installable
The Android SDK **0.2.0** is not published: nothing is on Maven Central, and the coordinates
`io.mozia:mozia-android` are provisional. This page describes the 0.2.0 source; see
[Android SDK](/sdks/android) for its status.
:::

Upload, list, and manage files.

## Upload

```kotlin
// From file
val file = java.io.File("path/to/photo.jpg")
val response = mozia.files.upload(1, file, "photo.jpg")

// From bytes
val bytes = "Hello".toByteArray()
val response = mozia.files.uploadBytes(1, bytes, "hello.txt")

val fileId = response.data.id
```

## List files

```kotlin
val list = mozia.files.list(1, limit = 20, offset = 0)
val files = list.data
```

## Get download URL

```kotlin
val url = mozia.files.getUrl(1, fileId)
// Append X-Mozia-App-Key and X-Mozia-Session-Token when fetching
```

## Delete

```kotlin
mozia.files.delete(1, fileId)
```
