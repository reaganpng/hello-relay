const NTFY_URL = "https://ntfy.sh/fatal-hello-addaf251b1ca";
const ALLOWED_ORIGIN = "https://helloworldies.chickenkiller.com";

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", ALLOWED_ORIGIN);
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (req.method !== "POST") {
    return res.status(405).send("Method Not Allowed");
  }

  try {
    const raw = typeof req.body === "string" ? req.body : JSON.stringify(req.body || {});
    const data = raw ? JSON.parse(raw) : {};

    // Read real IP and location headers from Vercel
    const forwarded = req.headers["x-forwarded-for"] || "";
    const realIp = forwarded.split(",")[0].trim() || req.headers["x-real-ip"] || "unknown";

    data.ip = realIp;
    data.city = req.headers["x-vercel-ip-city"] || data.city || "";
    data.region = req.headers["x-vercel-ip-country-region"] || data.region || "";
    data.country = req.headers["x-vercel-ip-country"] || data.country || "";
    data.ts = data.ts || new Date().toISOString();

    const resp = await fetch(NTFY_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify(data),
    });

    return res.status(resp.status).send(resp.ok ? "ok" : "upstream_error");
  } catch (err) {
    return res.status(500).send("error");
  }
}
