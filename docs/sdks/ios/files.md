---
description: Upload, list and manage files with the Mozia iOS SDK 0.2.0 (not yet published).
---

# Files (iOS)

::: info Not yet installable
The iOS SDK **0.2.0** is not published: its repository is private and has no release tag, so
Swift Package Manager cannot resolve it yet. This page describes the 0.2.0 source; see
[iOS SDK](/sdks/ios) for its status.
:::

Upload, list, and manage files.

## Upload

```swift
let imageData = UIImage(named: "photo")!.jpegData(compressionQuality: 0.8)!

let response = try await mozia.files.upload(appId: 1.asAppId, data: imageData, filename: "photo.jpg")
let fileId = response.data.id
```

## List files

```swift
let list = try await mozia.files.list(appId: 1.asAppId, limit: 20, skip: 0)
let files = list.data
```

## Get download URL

```swift
let url = mozia.files.getUrl(appId: 1.asAppId, fileId: fileId)
// Append X-Mozia-App-Key and X-Mozia-Session-Token when fetching
```

## Delete

```swift
try await mozia.files.delete(appId: 1.asAppId, fileId: fileId)
```

## With Data

```swift
let textData = "Hello".data(using: .utf8)!
try await mozia.files.upload(appId: 1.asAppId, data: textData, filename: "hello.txt")
```
