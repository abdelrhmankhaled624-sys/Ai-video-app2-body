export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const token = process.env.REPLICATE_API_TOKEN;
  if (!token) {
    return res.status(500).json({
      error: "REPLICATE_API_TOKEN is missing in Vercel Environment Variables."
    });
  }

  const id = String(req.query?.id || "").trim();
  if (!id) {
    return res.status(400).json({ error: "Prediction id is required." });
  }

  try {
    const response = await fetch(`https://api.replicate.com/v1/predictions/${encodeURIComponent(id)}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      }
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return res.status(response.status).json({
        error: data?.detail || "Failed to fetch prediction status"
      });
    }

    return res.status(200).json(data);
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : "Unexpected server error"
    });
  }
}
