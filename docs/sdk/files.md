# Files

Upload, list, and manage files.

## Upload

```ts
const file = document.querySelector('input[type="file"]').files[0];

const { data } = await mozia.files.upload(appId, file, 'photo.jpg');
console.log(data.id); // file ID
```

## List files

```ts
const { data: files } = await mozia.files.list(appId, 20, 0);
```

## Get download URL

```ts
const url = mozia.files.getUrl(appId, fileId);
// Append X-Mozia-App-Key and X-Mozia-Session-Token when fetching
```

## Delete

```ts
await mozia.files.delete(appId, fileId);
```

## With Blob

```ts
const blob = new Blob(['Hello'], { type: 'text/plain' });
await mozia.files.upload(appId, blob, 'hello.txt');
```
