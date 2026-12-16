import express from "express";
import multer from "multer";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { createUploadMiddleware } from "./express.js";

function createUploadApp(mode: "single" | "multiple" = "single") {
  const app = express();

  const upload = createUploadMiddleware(
    {
      fieldName: "file",
      maxFileSizeBytes: 4,
      maxFiles: 1,
      allowedMimeTypes: ["image/png"],
    },
    multer.memoryStorage(),
    mode,
  );

  app.post("/upload", upload, (req, res) => {
    const file = req.file;
    const files = Array.isArray(req.files) ? req.files : [];

    res.status(201).json({
      originalName: file?.originalname,
      size: file?.size,
      fileCount: files.length,
    });
  });

  return app;
}

describe("upload middleware", () => {
  it("accepts a file with an allowed MIME value within the size limit", async () => {
    const response = await request(createUploadApp())
      .post("/upload")
      .attach("file", Buffer.from("ok"), {
        filename: "image.png",
        contentType: "image/png",
      })
      .expect(201);

    expect(response.body).toMatchObject({
      originalName: "image.png",
      size: 2,
    });
  });

  it("returns 415 when the request MIME value is not allowed", async () => {
    const response = await request(createUploadApp())
      .post("/upload")
      .attach("file", Buffer.from("ok"), {
        filename: "document.txt",
        contentType: "text/plain",
      })
      .expect(415);

    expect(response.body.error.code).toBe("UPLOAD_TYPE_NOT_ALLOWED");
  });

  it("returns 413 when a file exceeds the size limit", async () => {
    const response = await request(createUploadApp())
      .post("/upload")
      .attach("file", Buffer.from("12345"), {
        filename: "large.png",
        contentType: "image/png",
      })
      .expect(413);

    expect(response.body.error.code).toBe("UPLOAD_TOO_LARGE");
  });

  it("returns a JSON 400 response when the file count exceeds the limit", async () => {
    const response = await request(createUploadApp("multiple"))
      .post("/upload")
      .attach("file", Buffer.from("a"), {
        filename: "one.png",
        contentType: "image/png",
      })
      .attach("file", Buffer.from("b"), {
        filename: "two.png",
        contentType: "image/png",
      })
      .expect(400);

    expect(response.body.error.code).toBe("UPLOAD_TOO_MANY_FILES");
  });
});
