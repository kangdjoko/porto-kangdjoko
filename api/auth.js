import { redis, safeEq, newSession, cookie, isAdmin, sameOrigin } from "../lib/server.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const a = req.query.action;
  if (a === "me") return res.json({ admin: isAdmin(req) });
  if (req.method !== "POST" || !sameOrigin(req)) return res.status(405).json({ error: "Tidak diizinkan" });

  if (a === "logout") {
    res.setHeader("Set-Cookie", cookie("", 0));
    return res.json({ ok: true });
  }
  if (a === "login") {
    const { ADMIN_USER, ADMIN_PASSWORD, SESSION_SECRET } = process.env;
    if (!ADMIN_USER || !ADMIN_PASSWORD || !SESSION_SECRET)
      return res.status(500).json({ error: "ADMIN_USER, ADMIN_PASSWORD, dan SESSION_SECRET belum diisi di Vercel" });
    try {
      // Batasi percobaan: 8 kali per 15 menit per IP
      const ip = (req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "x";
      const key = `rl:${ip}`;
      const n = await redis.incr(key);
      if (n === 1) await redis.expire(key, 900);
      if (n > 8) return res.status(429).json({ error: "Terlalu banyak percobaan. Coba lagi 15 menit lagi." });

      const { username = "", password = "" } = req.body || {};
      const ok = safeEq(username, ADMIN_USER) & safeEq(password, ADMIN_PASSWORD);
      if (!ok) return res.status(401).json({ error: "Username atau kata sandi salah" });
      await redis.del(key);
      res.setHeader("Set-Cookie", cookie(newSession(), 604800));
      return res.json({ ok: true });
    } catch (e) {
      return res.status(500).json({ error: "Gagal terhubung ke Redis. Periksa penyimpanan di Vercel." });
    }
  }
  res.status(400).json({ error: "Aksi tidak dikenal" });
}
