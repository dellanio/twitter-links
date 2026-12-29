import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { authorized, manage, withStats } from "../server/campaigns.js";
import keepalive from "../api/keepalive.js";
import event from "../api/event.js";

test("falha de estatísticas preserva os dados e não inventa zeros", async () => {
  const result = await withStats({slug:"abc"}, async () => { throw new Error(); });
  assert.deepEqual(result, {slug:"abc",stats:null});
});

test("cron sem segredo nunca aceita o token do cliente", async () => {
  delete process.env.CRON_SECRET;
  process.env.LINKDROP_BOT_TOKEN = randomUUID();
  const res = {setHeader(){}, status(code){return {end: () => code}}};
  assert.equal(await keepalive({headers:{authorization:"Bearer " + process.env.LINKDROP_BOT_TOKEN}}, res), 401);
});

test("ignora prévias, verify e origens externas antes de consultar o banco", async () => {
  const res = {setHeader(){}, status(code){return {end: () => code}}};
  for (const extra of [{"user-agent":"Twitterbot/1.0"}, {"user-agent":"facebookexternalhit"},
    {"x-linkdrop-verify":"1"}, {"sec-fetch-site":"cross-site"}]) {
    const headers = {"x-linkdrop-event":"1", "user-agent":"Mozilla", ...extra};
    assert.equal(await event({method:"POST", headers}, res), 204);
  }
});

process.env.LINKDROP_PUBLIC_URL = "https://links.example.org";
const token = randomUUID();
test("autorização falha fechada", () => {
  assert.ok(!authorized("Bearer ", ""));
  assert.ok(!authorized("Bearer " + randomUUID(), token));
  assert.ok(authorized("Bearer " + token, token));
});

test("campanhas permanentes, idempotência, paginação e pausa", async () => {
  const rows = [];
  async function db(params, method, data) {
    if (method === "POST") {
      if (rows.some(r => r.slug === data.slug || r.request_id === data.request_id))
        throw Object.assign(new Error(), { status: 409 });
      rows.push({ ...data, revision: 1 });
      return [rows.at(-1)];
    }
    const selected = rows.filter(r => Object.entries(params).every(([k, v]) =>
      ["order", "limit"].includes(k) || (v.startsWith("gt.") ? r[k] > v.slice(3) : String(r[k]) === v.slice(3))));
    if (method === "PATCH") selected.forEach(r => Object.assign(r, data));
    return selected;
  }
  const key = randomUUID();
  const call = (method, query, body, id = key) => manage({ method, query, body, headers: { "idempotency-key": id } }, db);
  const data = { slug: "abc", destination: "https://example.org/file" };
  const first = await call("POST", {}, data);
  assert.equal(first.publicUrl, "https://links.example.org/abc");
  assert.deepEqual(await call("POST", {}, data), first);
  await assert.rejects(call("POST", {}, data, randomUUID()), { status: 409 });
  await assert.rejects(call("POST", {}, { ...data, slug: "other" }), { status: 409 });
  for (const invalid of [{slug:"admin"}, {slug:"../abc"}, {expiresAt:null}, {destination:"javascript:void(0)"}])
    await assert.rejects(call("POST", {}, { ...data, ...invalid }), { status: 400 });
  await call("POST", {}, { ...data, slug: "def" }, randomUUID());
  assert.equal((await call("GET", { limit: "1" })).nextCursor, "abc");
  assert.equal((await call("GET", { cursor: "abc" })).items[0].slug, "def");
  const query = { slug: "abc" };
  assert.equal((await call("PATCH", query, { active: false })).active, false);
  await assert.rejects(call("PATCH", query, { slug: "def" }), { status: 400 });
  await assert.rejects(call("DELETE", query), { status: 405 });
  assert.equal((await call("PATCH", query, { active: true })).publicUrl, first.publicUrl);
});
