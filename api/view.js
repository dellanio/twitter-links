import { readFile } from "node:fs/promises";
import { exportPage } from "../src/campaign.js";
import { database, validSlug } from "../server/campaigns.js";

export default async function view(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("X-Robots-Tag", "noindex");
  const { slug } = req.query;
  if (!["GET", "HEAD"].includes(req.method)) return res.status(405).end();
  if (!validSlug(slug)) return res.status(404).end();
  try {
    const [row] = await database({ slug: "eq." + slug, active: "eq.true", select: "config" });
    if (!row) return res.status(404).send("Campanha indisponível.");
    const template = await readFile("generated/campaign.html", "utf8");
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    return res.status(200).send(exportPage(template, { ...row.config, slug }));
  } catch {
    return res.status(503).send("Serviço temporariamente indisponível.");
  }
}
