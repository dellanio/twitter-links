// Use only with an isolated PostgREST instance configured for service_role.
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";
import admin from "../api/admin/campaigns.js";
import view from "../api/view.js";
import event from "../api/event.js";
import keepalive from "../api/keepalive.js";

process.env.SUPABASE_URL = "http://127.0.0.1:38172";
process.env.SUPABASE_SECRET_KEY = "local-test";
process.env.LINKDROP_PUBLIC_URL = "https://example.org";
process.env.LINKDROP_BOT_TOKEN = randomUUID();
// Supabase's gateway strips this prefix before forwarding to PostgREST.
const request = globalThis.fetch;
globalThis.fetch = (url, options) => {
  assert.equal(url.origin, process.env.SUPABASE_URL);
  url.pathname = url.pathname.replace("/rest/v1/", "/");
  return request(url, options);
};
const slug = "check-" + randomUUID();
const headers = { authorization: "Bearer " + process.env.LINKDROP_BOT_TOKEN, "idempotency-key": randomUUID() };
async function call(handler, method, query, body, auth = headers) {
  const res = {
    setHeader() {}, status(code) { this.code = code; return this; },
    json(data) { return [this.code, data]; }, send(data) { return this.json(data); },
    end() { return [this.code]; }
  };
  return handler({method, query, body, headers: auth}, res);
}
assert.equal((await call(admin, "GET", {}, null, {}))[0], 401);
const create = () => call(admin, "POST", {}, {slug, destination:"https://example.org/test"});
const first = await create();
assert.equal(first[0], 200, JSON.stringify(first));
assert.deepEqual(await create(), first);
assert.equal((await call(admin, "GET", {slug}))[1].slug, slug);
const page = () => call(view, "GET", {slug}, null, {});
const [status, html] = await page();
assert.equal(status, 200);
assert.ok(html.includes("https://example.org/test") && !html.includes('id="editor"'));
const stats = async () => (await call(admin, "GET", {slug}))[1].stats;
const track = (name, extra = {}) => call(event, "POST", {}, {slug, event:name},
  { "user-agent":"Mozilla/5.0", "x-linkdrop-event":"1", ...extra });
await track("visit", {"user-agent":"Twitterbot/1.0"});
await track("visit", {"x-linkdrop-verify":"1"});
assert.deepEqual(await stats(), { visits:0, unlocks:0 });
const writes = await Promise.all(Array.from({length:12}, () => track("visit")));
assert.ok(writes.every(([code]) => code === 204), JSON.stringify(writes));
await track("unlock");
assert.deepEqual(await stats(), { visits:12, unlocks:1 });
assert.deepEqual((await call(admin, "GET", {}))[1].items.find(item => item.slug === slug).stats, await stats());
process.env.CRON_SECRET = randomUUID();
assert.equal((await call(keepalive, "GET", {}))[0], 401);
assert.equal((await call(keepalive, "GET", {}, null, {authorization:"Bearer " + process.env.CRON_SECRET}))[0], 204);
assert.equal((await call(admin, "PATCH", {slug}, {active:false}))[1].active, false);
assert.equal((await page())[0], 404);
await track("visit");
assert.deepEqual(await stats(), { visits:12, unlocks:1 });
assert.equal((await call(admin, "PATCH", {slug}, {active:true}))[1].active, true);
assert.equal((await page())[0], 200);
console.log("OK PostgreSQL, PostgREST, API, HTML, pausa e reativação");
