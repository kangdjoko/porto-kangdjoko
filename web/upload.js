import { upload } from "@vercel/blob/client";
window.blobUpload = (path, file) =>
  upload(path, file, { access: "public", handleUploadUrl: "/api/upload", contentType: file.type || undefined, multipart: file.size > 5e6 });
