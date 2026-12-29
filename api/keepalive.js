import { authorized, database } from "../server/campaigns.js";

export default async function keepalive(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (!authorized(req.headers.authorization, process.env.CRON_SECRET || ""))
    return res.status(401).end();
  if (req.method !== "GET") return res.status(405).end();
  try {
    await Promise.all([
      database({ select: "slug", order: "created_at.desc", limit: 1 }),
      database({ select: "revision", active: "eq.true", limit: 1 }),
      database({ select: "visits,unlocks", limit: 1 }, "GET", undefined, "linkdrop_stats")
    ]);
    return res.status(204).end();
  } catch {
    return res.status(503).end();
  }
}
