import { all } from "../lib/server.js";

// Publik: hanya proyek berstatus "published"
export default async function handler(req, res) {
  try {
    const items = (await all()).filter((p) => p.status === "published").sort((a, b) => (b.ts || 0) - (a.ts || 0));
    res.setHeader("Cache-Control", "public, s-maxage=10, stale-while-revalidate=60");
    res.json({ items });
  } catch (e) {
    res.status(500).json({ error: "Gagal memuat data" });
  }
}
