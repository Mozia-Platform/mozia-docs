# File Storage

Upload and serve files. Integrates with Laravel's filesystem (local, S3, etc.).

## Upload

```ts
await mozia.files.upload(appId, fileBlob, 'photo.jpg');
```

## List

```ts
const { data: files } = await mozia.files.list(appId, 20, 0);
```

## Download URL

```ts
const url = mozia.files.getUrl(appId, fileId);
// Fetch with X-Mozia-App-Key (and session if private)
```

## Delete

```ts
await mozia.files.delete(appId, fileId);
```

## Storage backend

Configure in Laravel `config/filesystems.php`. Default: local disk. Can use S3, R2, etc.
