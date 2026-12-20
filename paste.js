const crypto = require("crypto");
const redis = require("./_redis");
const A = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

function rid(n = 24) {
  const b = crypto.randomBytes(n);
  let s = "";
  for (let i = 0; i < n; i++) s += A[b[i] % A.length];
  return s;
}

function same(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });

  const admin = process.env.ADMIN_PASSWORD;
  if (!admin) return res.status(500).json({ error: "Set ADMIN_PASSWORD in Vercel first" });
  if (!same(req.headers["x-password"] || "", admin))
    return res.status(401).json({ error: "Wrong password" });

  const code = req.body && typeof req.body.code === "string" ? req.body.code : "";
  if (!code.trim()) return res.status(400).json({ error: "Empty paste" });
  if (code.length > 500000) return res.status(413).json({ error: "Too large (500 KB max)" });

  for (let i = 0; i < 5; i++) {
    const id = rid();
    const r = await redis(["SET", "paste:" + id, code, "NX"]);
    if (r.result === "OK") return res.status(200).json({ id });
  }
  res.status(500).json({ error: "Could not save" });
};
