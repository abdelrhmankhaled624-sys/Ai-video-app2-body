import fs from "fs";
import path from "path";

const ALLOWED_EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif"]);

export default function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const assetsDir = path.join(process.cwd(), "assets");
    if (!fs.existsSync(assetsDir)) {
      return res.status(200).json({ files: [] });
    }

    const files = fs
      .readdirSync(assetsDir, { withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => entry.name)
      .filter((name) => ALLOWED_EXT.has(path.extname(name).toLowerCase()))
      .sort((a, b) => a.localeCompare(b))
      .map((name) => {
        const cleanTitle = name
          .replace(/\.[^.]+$/, "")
          .replace(/[-_]+/g, " ")
          .trim();
        return {
          name,
          title: cleanTitle || "assets/knight.jpg",
          url: `/assets/${encodeURIComponent(name)}`
        };
      });

    res.setHeader("Cache-Control", "no-store");
    return res.status(200).json({ files });
  } catch (err) {
    return res.status(500).json({ error: err?.message || "Failed to read assets directory" });
  }
}
