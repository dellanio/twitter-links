import { database, validSlug } from "../server/campaigns.js";

const preview = /bot|crawler|spider|preview|facebookexternalhit|facebot|whatsapp|skypeuripreview|embedly|linkdrop-verify|unfurl|headlesschrome/i;

export default async function event(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).end();
  const agent = req.headers["user-agent"];
  if (!agent || preview.test(agent) || req.headers["x-linkdrop-verify"] ||
      req.headers["x-linkdrop-event"] !== "1" ||
      (req.headers["sec-fetch-site"] && req.headers["sec-fetch-site"] !== "same-origin"))
    return res.status(204).end();
  const { slug, event } = req.body ?? {};
  if (!validSlug(slug) || !["visit", "unlock"].includes(event)) return res.status(400).end();
  try {
    await database({}, "POST", { p_slug: slug, p_event: event }, "rpc/linkdrop_count");
    return res.status(204).end();
  } catch {
    return res.status(503).end();
  }
}
