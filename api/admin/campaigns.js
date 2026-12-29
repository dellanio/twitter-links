import { authorized, manage, withStats } from "../../server/campaigns.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  if (!authorized(req.headers.authorization)) return res.status(401).json({ error: "Acesso negado" });
  try {
    const result = await withStats(await manage(req));
    return res.status(200).json(result);
  } catch (e) {
    if ([400, 404, 405, 409].includes(e.status)) return res.status(e.status).json({ error: e.message });
    return res.status(503).json({ error: "Serviço indisponível" });
  }
}
