import { del } from "@vercel/blob";
import { redis, KEY, all, parse, isAdmin, sameOrigin } from "../lib/server.js";

const CATS = ["Desain Logo", "Poster", "3D"];
const STAT = ["published", "draft", "trash"];
const BLOB = /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\//;
const str = (v, n) => String(v ?? "").slice(0, n);
const urls = (p) => [p.img, ...(p.files || []).map((f) => f.a)].filter(Boolean);

function clean(b, old) {
  const id = str(b.id, 40);
  if (!/^[\w-]{1,40}$/.test(id)) throw new Error("ID tidak valid");
  const title = str(b.title, 80).trim();
  if (!title) throw new Error("Judul wajib diisi");
  const files = (Array.isArray(b.files) ? b.files : []).slice(0, 60)
    .filter((f) => f && BLOB.test(f.a))
    .map((f) => ({ id: str(f.id, 40), t: f.t === "vid" ? "vid" : "img", name: str(f.name, 120), a: f.a }));
  return {
    id, title,
    cat: CATS.includes(b.cat) ? b.cat : CATS[0],
    year: Math.min(2100, Math.max(2000, parseInt(b.year) || new Date().getFullYear())),
    desc: str(b.desc, 2000),
    c: Math.min(5, Math.max(0, parseInt(b.c) || 0)),
    r: [0.8, 1, 1.25, 1.5].includes(+b.r) ? +b.r : 1.25,
    img: b.img && BLOB.test(b.img) ? b.img : "",
    files,
    status: STAT.includes(b.status) ? b.status : "draft",
    ts: old ? old.ts : Date.now(),
  };
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (!isAdmin(req)) return res.status(401).json({ error: "Belum login" });
  const a = req.query.action;
  try {
    if (a === "list") return res.json({ items: await all() });
    if (req.method !== "POST" || !sameOrigin(req)) return res.status(405).json({ error: "Tidak diizinkan" });
    const b = req.body || {};

    if (a === "save") {
      const o = await redis.hget(KEY, String(b.id));
      const old = o ? parse(o) : null;
      const p = clean(b, old);
      await redis.hset(KEY, { [p.id]: JSON.stringify(p) });
      if (old) { // hapus berkas yang sudah tidak dipakai
        const keep = new Set(urls(p));
        const gone = urls(old).filter((u) => !keep.has(u));
        if (gone.length) await del(gone).catch(() => {});
      }
      return res.json({ ok: true, item: p });
    }
    if (a === "status" || a === "purge") {
      const id = String(b.id);
      const o = await redis.hget(KEY, id);
      if (!o) return res.status(404).json({ error: "Proyek tidak ditemukan" });
      const p = parse(o);
      if (a === "purge") {
        if (p.status !== "trash") return res.status(400).json({ error: "Pindahkan ke sampah terlebih dahulu" });
        const u = urls(p);
        if (u.length) await del(u).catch(() => {});
        await redis.hdel(KEY, id);
        return res.json({ ok: true });
      }
      if (!STAT.includes(b.status)) return res.status(400).json({ error: "Status tidak valid" });
      p.status = b.status;
      if (b.status === "trash") p.trashedAt = Date.now(); else delete p.trashedAt;
      await redis.hset(KEY, { [id]: JSON.stringify(p) });
      return res.json({ ok: true });
    }
    res.status(400).json({ error: "Aksi tidak dikenal" });
  } catch (e) {
    res.status(400).json({ error: e.message || "Gagal" });
  }
}
