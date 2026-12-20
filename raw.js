const redis = require("./_redis");

module.exports = async (req, res) => {
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cache-Control", "no-store");

  const id = String(req.query.id || "");
  const h = req.headers;
  const looksLikeBrowser =
    !!h["sec-fetch-dest"] || !!h["sec-fetch-mode"] || String(h.accept || "").includes("text/html");

  if (looksLikeBrowser && process.env.ALLOW_BROWSER !== "1")
    return res.status(404).send("Not found");
  if (!/^[A-Za-z0-9]{16,64}$/.test(id)) return res.status(404).send("Not found");

  const r = await redis(["GET", "paste:" + id]);
  if (r.result == null) return res.status(404).send("Not found");
  res.status(200).send(r.result);
};
