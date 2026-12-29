import { createHash, randomUUID, timingSafeEqual } from "node:crypto";
import { example, parseCampaign } from "../src/campaign.js";

const reserved = new Set(["api", "admin", "configurar", "index", "view"]);
export const validSlug = s => typeof s === "string" && s.length <= 64 &&
  /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s) && !reserved.has(s);
const digest = value => createHash("sha256").update(value).digest();
const fail = (status, error) => { throw Object.assign(new Error(error), { status }); };

export function authorized(header, token = process.env.LINKDROP_BOT_TOKEN) {
  return token?.length >= 32 && typeof header === "string" &&
    timingSafeEqual(digest(header), digest("Bearer " + token));
}

export async function database(params, method = "GET", data, resource = "linkdrop_campaigns") {
  const { SUPABASE_URL, SUPABASE_SECRET_KEY: key } = process.env;
  if (!key || !SUPABASE_URL) throw new Error("Database unavailable");
  const url = new URL("/rest/v1/" + resource, SUPABASE_URL);
  url.search = new URLSearchParams(params);
  const response = await fetch(url, {
    method, redirect: "error", signal: AbortSignal.timeout(8000),
    headers: { apikey: key, "Content-Type": "application/json", Prefer: "return=representation" },
    body: JSON.stringify(data)
  });
  if (response.status === 409) fail(409, "Conflito");
  if (!response.ok) throw new Error("Database unavailable");
  return response.status === 204 ? null : response.json();
}

export async function withStats(result, db = database) {
  const items = result.items ?? [result];
  if (!items.length) return result;
  try {
    const stats = await db({
      select: "slug,visits,unlocks",
      slug: "in.(" + items.map(item => item.slug).join(",") + ")"
    }, "GET", undefined, "linkdrop_stats");
    const bySlug = new Map(stats.map(({ slug, visits, unlocks }) => [slug, { visits, unlocks }]));
    for (const item of items) item.stats = bySlug.get(item.slug) ?? { visits: 0, unlocks: 0 };
  } catch {
    for (const item of items) item.stats = null;
  }
  return result;
}

function validate(body, previous) {
  const allowed = [...Object.keys(example), "active", ...(previous ? [] : ["slug"])];
  if (!body || typeof body !== "object" || Array.isArray(body) || !Object.keys(body).length ||
      Object.keys(body).some(k => !allowed.includes(k))) fail(400, "Campos inválidos");
  if ("active" in body && typeof body.active !== "boolean") fail(400, "Estado inválido");
  const fields = { ...(previous?.config ?? { ...example, destination: "" }), ...body };
  if (typeof fields.destination !== "string" || !/^https:\/\//i.test(fields.destination) ||
      fields.destination.length > 4096 || typeof fields.x !== "string" ||
      !Number.isInteger(fields.returnSeconds) || !Number.isInteger(fields.nextSeconds))
    fail(400, "Confira o destino HTTPS, perfil e tempos");
  const { value, errors } = parseCampaign(fields);
  if (errors) fail(400, Object.values(errors)[0]);
  return { config: value, active: body.active ?? previous?.active ?? true };
}

export async function manage({ method, query, body, headers }, db = database) {
  const { slug, cursor, limit = "25" } = query;
  if (slug !== undefined && !validSlug(slug)) fail(400, "Slug inválido");
  const base = new URL(process.env.LINKDROP_PUBLIC_URL || "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL);
  if (base.hostname === "undefined" || base.protocol !== "https:") throw new Error("Missing public URL");
  const format = row => ({
    ...row.config, slug: row.slug, active: row.active, revision: row.revision,
    createdAt: row.created_at, publicUrl: base.origin + "/" + row.slug
  });
  if (method === "GET" && !slug) {
    if (typeof limit !== "string" || !/^(?:[1-9]\d?|100)$/.test(limit) ||
        (cursor !== undefined && !validSlug(cursor))) fail(400, "Paginação inválida");
    const rows = await db({ order: "slug.asc", limit: Number(limit) + 1, ...(cursor && { slug: "gt." + cursor }) });
    const items = rows.slice(0, Number(limit)).map(format);
    return { items, nextCursor: rows.length > items.length ? items.at(-1).slug : null };
  }
  if (method === "POST" && !slug) {
    const id = headers["idempotency-key"];
    if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) fail(400, "Idempotency-Key deve ser UUID");
    const values = validate(body);
    const name = body.slug === undefined ? randomUUID().slice(0, 12) : body.slug;
    if (!validSlug(name)) fail(400, "Slug inválido ou reservado");
    const fingerprint = digest(JSON.stringify([body.slug, values])).toString("hex");
    try {
      return format((await db({}, "POST", { ...values, slug: name, request_id: id, fingerprint }))[0]);
    } catch (e) {
      if (e.status !== 409) throw e;
      const [old] = await db({ request_id: "eq." + id });
      if (old?.fingerprint === fingerprint) return format(old);
      fail(409, "Slug ou chave já utilizado");
    }
  }
  if (!slug || !["GET", "PATCH"].includes(method)) fail(405, "Operação indisponível");
  const filter = { slug: "eq." + slug };
  const [row] = await db(filter);
  if (!row) fail(404, "Campanha inexistente");
  if (method === "GET") return format(row);
  const [updated] = await db({ ...filter, revision: "eq." + row.revision }, "PATCH",
    { ...validate(body, row), revision: row.revision + 1 });
  if (!updated) fail(409, "Campanha alterada, consulte novamente");
  return format(updated);
}
