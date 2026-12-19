// Synchronisation des données SkyAra sur Vercel.
// Stockage : base Upstash Redis ajoutée depuis le tableau de bord Vercel.
// Variables d'environnement attendues (créées par Vercel) :
//   KV_REST_API_URL et KV_REST_API_TOKEN (ou UPSTASH_REDIS_REST_URL et UPSTASH_REDIS_REST_TOKEN)
//   SYNC_KEY : le code secret à taper une fois sur chaque appareil.
// GET  /api/state  : renvoie { data, t } (data = null si rien n'est encore enregistré)
// PUT  /api/state  : corps { data } ; enregistre et renvoie { t }

const KEY = "skyara:state";

function env(a, b) { return process.env[a] || process.env[b] || ""; }

async function redis(cmd) {
  const url = env("KV_REST_API_URL", "UPSTASH_REDIS_REST_URL");
  const token = env("KV_REST_API_TOKEN", "UPSTASH_REDIS_REST_TOKEN");
  if (!url || !token) throw new Error("base non configurée");
  const r = await fetch(url, {
    method: "POST",
    headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: JSON.stringify(cmd)
  });
  if (!r.ok) throw new Error("base : " + r.status);
  return (await r.json()).result;
}

function same(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && require("crypto").timingSafeEqual(x, y);
}

module.exports = async function (req, res) {
  res.setHeader("Cache-Control", "no-store");
  const secret = process.env.SYNC_KEY || "";
  if (!secret) return res.status(500).json({ error: "SYNC_KEY manquant" });
  if (!same(req.headers["x-sync-key"] || "", secret)) return res.status(401).json({ error: "code incorrect" });
  try {
    if (req.method === "GET") {
      const raw = await redis(["GET", KEY]);
      if (!raw) return res.status(200).json({ data: null, t: 0 });
      return res.status(200).json(JSON.parse(raw));
    }
    if (req.method === "PUT") {
      let body = req.body;
      if (typeof body === "string") body = JSON.parse(body);
      if (!body || typeof body.data !== "object" || !body.data || !Array.isArray(body.data.stations)) {
        return res.status(400).json({ error: "données invalides" });
      }
      const t = Date.now();
      const old = await redis(["GET", KEY]);
      if (old) await redis(["SET", KEY + ":precedent", old]);
      await redis(["SET", KEY, JSON.stringify({ data: body.data, t })]);
      return res.status(200).json({ t });
    }
    res.setHeader("Allow", "GET, PUT");
    return res.status(405).json({ error: "méthode non permise" });
  } catch (e) {
    return res.status(500).json({ error: String(e.message || e) });
  }
};
