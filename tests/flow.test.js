import test from "node:test";
import assert from "node:assert/strict";
import { example, parseCampaign, postUrl, exportPage } from "../src/campaign.js";
import { Flow } from "../src/flow.js";

const sample = "https://x.com/alice/status/123";
function start(settings = {}) {
  const flow = new Flow({ ...example, ...settings });
  flow.edit(sample);
  assert.equal(flow.next(1), true);
  return flow;
}

test("aceita os dois domínios, mobile, www, i/web, compartilhamento e foto", () => {
  for (const input of [sample, " x.com/alice/status/123 ", "http://mobile.twitter.com/alice/status/123?s=20",
    "www.x.com/alice/status/123/photo/1", "twitter.com/alice/status/123#details"]) {
    assert.equal(postUrl(input), sample);
  }
  assert.equal(postUrl("x.com/i/web/status/789"), "https://x.com/i/web/status/789");
});

test("perfil sem post, ID inválido e domínio diferente mantêm a primeira etapa", () => {
  const flow = new Flow(example);
  for (const bad of ["", "https://x.com/alice", "https://x.com/alice/status/teste",
    "https://x.com.exemplo.org/a/status/12", "https://x.com@exemplo.org/a/status/12", "x.com/a/status/1 test"]) {
    flow.edit(bad);
    assert.equal(flow.next(500000), false);
    assert.equal(flow.index, 0);
    assert.equal(flow.target, "");
  }
});

test("cada ação exige clique e, ao voltar, 6000 ms desde esse clique", () => {
  const flow = start();
  for (const [i, url] of ["https://x.com/" + example.x, example.telegram, example.post].entries()) {
    const time = (i + 1) * 10000;
    assert.equal(flow.target, url);
    assert.equal(flow.next(time), false);
    flow.open(time);
    flow.leave();
    assert.equal(flow.resume(time + 5999), "early");
    assert.equal(flow.next(time + 5999), false);
    flow.leave();
    assert.equal(flow.resume(time + 6000), "done");
    assert.equal(flow.completed, i + 2);
    assert.equal(flow.next(time + 6000), true);
  }
  assert.equal(flow.target, example.destination);
  assert.equal(flow.next(60000), false);
});

test("sem troca de aba, 7999 ms ainda bloqueiam e 8000 ms liberam Avançar", () => {
  const flow = start();
  for (let now = 10000; now < 40000; now += 10000) {
    flow.open(now);
    flow.resume(now + 6500);
    assert.equal(flow.remaining(now + 7999), 1);
    assert.equal(flow.next(now + 7999), false);
    assert.equal(flow.next(now + 8000), true);
  }
  assert.equal(flow.unlocked, true);
  assert.equal(flow.step, "unlock");
});

test("novo clique reinicia a espera e o tempo configurado prevalece", () => {
  const flow = start({ returnSeconds: 2, nextSeconds: 4 });
  flow.open(100);
  flow.open(3100);
  assert.equal(flow.next(4100), false);
  flow.leave();
  assert.equal(flow.resume(5100), "done");
  assert.equal(flow.next(5100), true);
  flow.open(5100);
  assert.equal(flow.next(9099), false);
  assert.equal(flow.next(9100), true);
});

test("a espera e o último passo sobrevivem à recarga", () => {
  let flow = start();
  for (let now = 10000; now < 40000; now += 10000) {
    flow.open(now);
    flow = new Flow(example, flow.snapshot(), now + 5900);
    assert.equal(flow.next(now + 5999), false);
    flow = new Flow(example, flow.snapshot(), now + 6000);
    assert.equal(flow.next(now + 6000), true);
  }
  const restored = new Flow(example, flow.snapshot(), 50000);
  assert.equal(restored.step, "unlock");
  assert.equal(restored.target, example.destination);
});

test("trocar o post após voltar preserva perfil e canal e só repete o post variável", () => {
  for (const post of ["", example.post]) {
    const flow = start({ post });
    for (let i = 1; i <= 3; i++) {
      flow.open(100);
      if (i === 3) assert.equal(flow.target, post || sample);
      flow.next(8100);
    }
    for (let i = 0; i < 4; i++) flow.back();
    flow.edit("x.com/bob/status/222");
    assert.equal(flow.isDone("repost"), !!post);
    assert.equal(flow.isDone("telegram"), true);
    for (let i = 0; i < 3; i++) assert.equal(flow.next(9000), true);
    assert.equal(flow.target, post || "https://x.com/bob/status/222");
    assert.equal(flow.next(9000), !!post);
  }
});

test("aplica validação ao formulário e aceita links de convite", () => {
  const { value } = parseCampaign({ ...example, telegram: "https://t.me/+abc-def", x: "https://twitter.com/test_1/", post: "" });
  assert.equal(value.x, "test_1");
  assert.equal(value.post, "");
  for (const [name, bad] of Object.entries({
    x: "x.com/not/profile", channel: " ", telegram: "https://t.me.example.org/canal",
    destination: "javascript:void(0)", post: "twitter.com/user", returnSeconds: -1,
    nextSeconds: 4, language: "z"
  })) assert.ok(parseCampaign({ ...example, [name]: bad }).errors[name]);
});

test("exportação mantém texto com tags como dados e preserva caracteres especiais", () => {
  const config = { ...example, channel: "</script>$&$'🟠" };
  const serialized = exportPage("%%CAMPAIGN%%", config);
  assert.ok(!serialized.includes("<"));
  assert.deepEqual(JSON.parse(serialized), config);
});
