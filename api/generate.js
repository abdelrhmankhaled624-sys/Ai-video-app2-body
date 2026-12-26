export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const token = process.env.REPLICATE_API_TOKEN;
  if (!token) {
    return res.status(500).json({
      error: "REPLICATE_API_TOKEN is missing in Vercel Environment Variables."
    });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
    const model = String(body.model || "").trim();
    const prompt = String(body.prompt || "").trim();
    const aspectRatio = String(body.aspect_ratio || "16:9").trim();
    const duration = Number(body.duration || 5);
    const fps = Number(body.fps || 24);
    const cameraMotion = String(body.camera_motion || "smooth dolly").trim();
    const stylePreset = String(body.style_preset || "cinematic").trim();

    if (!model || !prompt) {
      return res.status(400).json({ error: "Both model and prompt are required." });
    }

    const enrichedPrompt = `${prompt}, ${stylePreset} style, ${cameraMotion} camera movement, high detail, clean motion`;
    const isModelSlug = model.includes("/") && !model.includes(":");

    const endpoint = isModelSlug
      ? `https://api.replicate.com/v1/models/${encodeURI(model)}/predictions`
      : "https://api.replicate.com/v1/predictions";

    const input = {
      prompt: enrichedPrompt,
      aspect_ratio: aspectRatio,
      duration,
      fps
    };

    const payload = isModelSlug
      ? { input }
      : { version: model, input };

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Prefer: "wait=5"
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return res.status(response.status).json({
        error: data?.detail || data?.error || "Replicate request failed",
        details: data
      });
    }

    return res.status(200).json(data);
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : "Unexpected server error"
    });
  }
}
