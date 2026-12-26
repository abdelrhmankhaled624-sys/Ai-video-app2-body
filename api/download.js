export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const rawUrl = typeof req.query.url === "string" ? req.query.url : "";
  const rawName = typeof req.query.filename === "string" ? req.query.filename : "ai-video.mp4";

  let targetUrl;
  try {
    targetUrl = new URL(rawUrl);
  } catch {
    return res.status(400).json({ error: "Invalid video URL" });
  }

  const allowedHosts = [
    "replicate.delivery",
    "pbxt.replicate.delivery",
    "tjzk.replicate.delivery"
  ];
  const isAllowed =
    targetUrl.protocol === "https:" &&
    allowedHosts.some((host) => targetUrl.hostname === host || targetUrl.hostname.endsWith(`.${host}`));

  if (!isAllowed) {
    return res.status(403).json({ error: "Host not allowed for download proxy" });
  }

  try {
    const upstream = await fetch(targetUrl.toString());
    if (!upstream.ok) {
      return res.status(upstream.status).json({ error: "Failed to fetch video from source" });
    }

    const safeName = rawName.replace(/[^a-zA-Z0-9._-]/g, "_") || "ai-video.mp4";
    const contentType = upstream.headers.get("content-type") || "video/mp4";

    res.setHeader("Content-Type", contentType);
    res.setHeader("Content-Disposition", `attachment; filename="${safeName}"`);
    res.setHeader("Cache-Control", "no-store");

    const arrayBuffer = await upstream.arrayBuffer();
    return res.status(200).send(Buffer.from(arrayBuffer));
  } catch (err) {
    return res.status(500).json({ error: err?.message || "Download proxy error" });
  }
}
