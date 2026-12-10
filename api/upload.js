import { handleUpload } from "@vercel/blob/client";
import { isAdmin, sameOrigin } from "../lib/server.js";

// Unggahan langsung dari peramban ke Vercel Blob (mendukung video besar). Hanya admin yang login.
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  try {
    const json = await handleUpload({
      body: req.body,
      request: req,
      onBeforeGenerateToken: async () => {
        if (!isAdmin(req) || !sameOrigin(req)) throw new Error("Tidak diizinkan");
        return {
          allowedContentTypes: ["image/jpeg", "image/png", "image/webp", "image/gif", "video/mp4", "video/webm"],
          maximumSizeInBytes: 100 * 1024 * 1024,
          addRandomSuffix: true,
        };
      },
      onUploadCompleted: async () => {},
    });
    res.json(json);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
}
