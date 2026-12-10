import crypto from "node:crypto";
import { Redis } from "@upstash/redis";

export const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN,
});
export const KEY = "projects";

const sha = (s) => crypto.createHash("sha256").update(String(s)).digest();
export const safeEq = (a, b) => crypto.timingSafeEqual(sha(a), sha(b));
const sign = (p) => crypto.createHmac("sha256", process.env.SESSION_SECRET || "").update(p).digest("base64url");
export const newSession = () => { const p = String(Date.now() + 7 * 864e5); return `${p}.${sign(p)}`; };
export const cookie = (v, age) => `sid=${v}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${age}`;

export function isAdmin(req) {
  const m = /(?:^|;\s*)sid=([^;]+)/.exec(req.headers.cookie || "");
  if (!m || !process.env.SESSION_SECRET) return false;
  const [p, s] = m[1].split(".");
  return !!p && !!s && safeEq(sign(p), s) && Number(p) > Date.now();
}
export function sameOrigin(req) {
  try { return new URL(req.headers.origin).host === req.headers.host; } catch { return false; }
}
export const parse = (v) => (typeof v === "string" ? JSON.parse(v) : v);
export async function all() {
  const h = (await redis.hgetall(KEY)) || {};
  return Object.values(h).map(parse);
}
