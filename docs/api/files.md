# API: Files

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/apps/{app}/files` | List files |
| POST | `/api/apps/{app}/files` | Upload (multipart) |
| GET | `/api/apps/{app}/files/{file}` | Get / download |
| DELETE | `/api/apps/{app}/files/{file}` | Delete |

## Upload

```bash
curl -X POST "http://localhost:8000/api/apps/1/files" \
  -H "X-Mozia-App-Key: your-key" \
  -F "file=@photo.jpg"
```

## List

```bash
curl "http://localhost:8000/api/apps/1/files?limit=20&offset=0" \
  -H "X-Mozia-App-Key: your-key"
```
