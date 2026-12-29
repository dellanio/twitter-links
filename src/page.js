import { loadDraft, parseCampaign, languages, progressKey } from "./campaign.js";
import { Flow, steps, tasks } from "./flow.js";
import { words } from "./words.js";

const $ = selector => document.querySelector(selector);
const editable = !!$("#editor");
const embedded = JSON.parse($("#campaign").textContent);
const config = (editable && loadDraft()) || parseCampaign(embedded).value;
const identity = JSON.stringify(config);
const key = progressKey + (editable ? "demo" : "site:" + (embedded.slug || location.pathname));
const sent = new Set();
function count(event) {
  if (!embedded.slug || document.visibilityState !== "visible" || sent.has(event)) return;
  sent.add(event);
  try {
    fetch("/api/event", {
      method: "POST", keepalive: true, credentials: "omit", referrerPolicy: "no-referrer",
      headers: { "Content-Type": "application/json", "X-Linkdrop-Event": "1" },
      body: JSON.stringify({ slug: embedded.slug, event })
    }).catch(() => {});
  } catch { /* Statistics are optional. */ }
}
function countVisibleStep() {
  count("visit");
  if (flow.step === "unlock") count("unlock");
}
let storage, saved;
for (const name of ["localStorage", "sessionStorage"]) {
  try {
    const area = window[name];
    const data = JSON.parse(area.getItem(key));
    storage = area;
    if (data?.identity === identity && data.progress) saved = data;
    break;
  } catch { /* O fluxo também funciona sem armazenamento. */ }
}

const flow = new Flow(config, saved?.progress);
let language = languages.includes(saved?.language) ? saved.language : config.language;
let t = words[language];
let warning = "";
let timer;

function save() {
  try {
    storage?.setItem(key, JSON.stringify({ identity, language, progress: flow.snapshot() }));
  } catch { /* Navegação privada ou falta de espaço. */ }
}

function label(pattern, n) {
  return pattern.replace(/\{(x|action|n|total)\}/g, (_, k) => ({
    x: config.x, n, total: tasks.length, action: t.buttons[flow.index]
  })[k]);
}

document.title = "Linkdrop · @" + config.x;
$("#profile").href = "https://x.com/" + config.x;
$("#profile span").textContent = "@" + config.x;
$("#profile").title = "@" + config.x;
$("#url").placeholder = "x.com/" + config.x + "/status/...";
$("#url").value = flow.input;
const icons = ["chain", "user", "heart", "lock"];
const list = steps.map(() => {
  const li = document.createElement("li");
  li.innerHTML = '<div><svg class="line" aria-hidden="true"><use/></svg></div><span></span>';
  return $("#checklist").appendChild(li);
});

function translate() {
  document.documentElement.lang = language === "pt" ? "pt-BR" : language;
  t = words[language];
  $("#language").value = language;
  $("#language").setAttribute("aria-label", t.language);
  $("#locale").textContent = document.documentElement.lang.toUpperCase();
  if (editable) {
    $("#editor span").textContent = t.edit;
    $("#editor").setAttribute("aria-label", t.edit);
  }
  $("#lead").textContent = t.title[0];
  $("#accent").textContent = t.title[1];
  $("#privacy").textContent = t.privacy;
  $("#by").textContent = t.by;
  list.forEach((li, i) => li.querySelector("span").textContent = t.labels[i]);
  $("#field").textContent = t.field;
  $("#paste span").textContent = t.buttons[0];
  $("#back span").textContent = t.back;
  $("#next span").textContent = t.next;
}

function status() {
  clearTimeout(timer);
  const remaining = flow.remaining(Date.now());
  const done = flow.isDone(flow.step);
  $("#next").setAttribute("aria-disabled", String(remaining > 0));
  let message = "", style = "";
  if (warning === "clipboard") {
    message = t.clipboard;
  } else if (done) {
    message = t.done[flow.index];
    style = "good";
  } else if (remaining === 0) {
    message = t.ready;
    style = "good";
  } else if (remaining !== null) {
    message = label(warning === "early" ? t.early : t.wait, remaining);
    if (warning === "early") style = "error";
    // O relógio absoluto continua válido quando o navegador pausa timers em segundo plano.
    const deadline = flow.pending.start + config.nextSeconds * 1000;
    timer = setTimeout(status, Math.max(1, deadline - Date.now() - (remaining - 1) * 1000));
  } else if (flow.index === 0 && (flow.input || warning)) {
    message = t.invalid;
    style = "error";
  } else if (warning === "first") {
    message = label(t.first);
    style = "error";
  }
  $("#message").textContent = message;
  $("#message").className = style;
  $("#url").setAttribute("aria-invalid", String(flow.index === 0 && style === "error"));
}

function progress() {
  list.forEach((li, i) => {
    const done = flow.isDone(steps[i]);
    li.classList.toggle("done", done);
    if (i === flow.index) li.setAttribute("aria-current", "step");
    else li.removeAttribute("aria-current");
    li.querySelector("use").setAttribute("href", "#" + (done ? "tick" : icons[i]));
    li.setAttribute("aria-label", t.labels[i] + (done ? ", " + t.finished : ""));
  });
  status();
  save();
}

function show(focus = false) {
  const i = flow.index;
  const final = flow.step === "unlock";
  $(".card").dataset.step = flow.step;
  $("#tag").textContent = final ? t.unlock : label(t.tag, String(i + 1).padStart(2, "0"));
  $("#heading").textContent = label(t.headings[i]);
  $("#description").textContent = t.descriptions[i];
  $(".entry").hidden = i !== 0;
  $("#action").hidden = i === 0;
  if (i) {
    $("#action span").textContent = t.buttons[i];
    $("#action").href = flow.target;
  } else {
    $("#action").removeAttribute("href");
  }
  $("#back").hidden = !i;
  $("#next").hidden = final;
  progress();
  if (focus) $("#heading").focus({ preventScroll: true });
  countVisibleStep();
}

function onInput() {
  warning = "";
  flow.edit($("#url").value);
  progress();
}
$("#url").addEventListener("input", onInput);
$("#url").addEventListener("keydown", event => {
  if (event.key === "Enter") $("#next").click();
});
$("#paste").addEventListener("click", async () => {
  try {
    const value = await navigator.clipboard.readText();
    if (flow.index !== 0) return;
    $("#url").value = value.trim();
    onInput();
  } catch {
    if (flow.index !== 0) return;
    $("#url").focus();
    warning = "clipboard";
    status();
  }
});
$("#language").addEventListener("change", event => {
  language = event.target.value;
  translate();
  show();
});
$("#action").addEventListener("click", () => {
  if (flow.step === "unlock") return;
  flow.open(Date.now());
  warning = "";
  progress();
});
$("#back").addEventListener("click", () => {
  flow.back();
  warning = "";
  show(true);
});
$("#next").addEventListener("click", () => {
  if (flow.next(Date.now())) {
    warning = "";
    show(true);
  } else {
    if (!flow.pending || flow.pending.name !== flow.step) warning = "first";
    status();
  }
});

function resume() {
  if (document.hidden) return;
  countVisibleStep();
  const state = flow.resume(Date.now());
  if (state) {
    warning = state === "early" ? "early" : "";
    progress();
  } else status();
}
window.addEventListener("blur", () => flow.leave());
window.addEventListener("focus", resume);
window.addEventListener("pageshow", event => {
  if (event.persisted && editable && JSON.stringify(loadDraft() || embedded) !== identity) {
    location.reload();
  } else resume();
});
document.addEventListener("visibilitychange", () => document.hidden ? flow.leave() : resume());

translate();
show();
