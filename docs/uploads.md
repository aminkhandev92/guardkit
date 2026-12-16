# File Uploads

GuardKit provides Express upload middleware built on Multer. Import `createUploadMiddleware()` from `@aminkhan92/guardkit/express` and choose a Multer storage engine in your app.

## Configure an upload field

```typescript
import multer from "multer";
import { createUploadMiddleware } from "@aminkhan92/guardkit/express";

const uploadImage = createUploadMiddleware(
  {
    fieldName: "photo",
    maxFileSizeBytes: 5 * 1024 * 1024,
    maxFiles: 1,
    allowedMimeTypes: ["image/jpeg", "image/png"],
  },
  multer.memoryStorage(),
);

app.post("/profile/photo", uploadImage, (req, res) => {
  const file = req.file;

  if (!file) {
    res.status(400).json({ error: "A photo is required." });
    return;
  }

  // Process or store the file according to your application's needs.
  res.status(201).json({
    originalName: file.originalname,
    mimeType: file.mimetype,
    sizeBytes: file.size,
  });
});
```

For the example above, send a `multipart/form-data` request with one file field named `photo`.

## Upload multiple files

Set `maxFiles` to the permitted count and pass the `"multiple"` mode:

```typescript
const uploadPhotos = createUploadMiddleware(
  {
    fieldName: "photos",
    maxFileSizeBytes: 5 * 1024 * 1024,
    maxFiles: 4,
    allowedMimeTypes: ["image/jpeg", "image/png"],
  },
  multer.memoryStorage(),
  "multiple",
);

app.post("/gallery", uploadPhotos, (req, res) => {
  const files = Array.isArray(req.files) ? req.files : [];
  res.status(201).json({ received: files.length });
});
```

## Configuration options

| Option             | Meaning                                                    |
| ------------------ | ---------------------------------------------------------- |
| `fieldName`        | Multipart form field name accepted by the middleware.      |
| `maxFileSizeBytes` | Maximum size for each uploaded file, in bytes.             |
| `maxFiles`         | Maximum file count accepted for the field.                 |
| `allowedMimeTypes` | MIME values accepted from the multipart request.           |
| `storage` argument | Multer storage engine selected by the application.         |
| `mode` argument    | `"single"` by default, or `"multiple"` to accept an array. |

Oversized files receive a 413 JSON error. Disallowed MIME values receive a 415 JSON error. Unexpected or excessive files receive a 400 JSON error.

## Storage choices

### Memory storage

`multer.memoryStorage()` keeps the complete file contents in the Node.js process as a buffer. Use it only with conservative size and request limits, and process or transfer files promptly. Large files or many simultaneous uploads can use substantial memory.

### Disk or custom storage

Multer also supports disk storage and custom storage engines. Configure destinations, filenames, cleanup, and access controls for your deployment. Do not use a client-supplied filename as a trusted path.

## File type checks

GuardKit compares the MIME type reported by the multipart request to `allowedMimeTypes`. A client can provide a false MIME value, so this check alone does not confirm the actual file format. Applications that need stronger file validation should inspect file signatures with an appropriate maintained tool and apply their own scanning and storage policies.

## Current limitations

- The adapter does not choose or manage persistent storage for the application.
- MIME type validation does not inspect file contents.
- Per-route limits are provided by configuring middleware on that route; they are not loaded automatically from `guard.config.ts`.
- Upload behavior and types may change while GuardKit is under development.
