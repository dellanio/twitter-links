import { loadDraft, parseCampaign, languages } from "./campaign.js";
import { Flow, steps } from "./flow.js";
import { words } from "./words.js";

const $ = selector => document.querySelector(selector);
const editable = !!$("#editor");
const embedded = JSON.parse($("#campaign").textContent);
const config = (editable && loadDraft()) || parseCampaign(embedded).value;
const identity = JSON.stringify(config);
const key = "social-drop:progress:v1:" + (editable ? "demo" : "site");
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
  return pattern.replace(/\{(x|channel|action|n)\}/g, (_, k) => ({
    x: config.x, channel: config.channel, n, action: t.buttons[flow.index]
  })[k]);
}

document.title = config.channel + " | @" + config.x;
$("#profile").href = "https://x.com/" + config.x;
$("#profile span").textContent = "@" + config.x;
$("#channel").href = config.telegram;
$("#channel span").textContent = config.channel;
$("#url").placeholder = "https://x.com/" + config.x + "/status/......";
$("#url").value = flow.input;
const list = steps.map(() => $("#checklist").appendChild(document.createElement("li")));
const bars = [...document.querySelectorAll(".bars i")];

function translate() {
  document.documentElement.lang = language === "pt" ? "pt-BR" : language;
  t = words[language];
  $("#language").value = language;
  $("#language").setAttribute("aria-label", t.language);
  $("#lead").textContent = t.title[0];
  $("#accent").textContent = t.title[1];
  $("#summary").textContent = t.summary;
  $("#how").textContent = t.how;
  list.forEach((li, i) => {
    li.textContent = i === 2 ? t.telegram : label(t.headings[i]);
    li.dataset.label = i === 4 ? t.unlock : label(t.step, i + 1);
  });
  $("#url").setAttribute("aria-label", t.field);
  $("#paste").textContent = t.buttons[0];
  $("#back").textContent = "← " + t.back;
  $("#next").textContent = t.next + " →";
}

function status() {
  clearTimeout(timer);
  const remaining = flow.remaining(Date.now());
  const done = flow.isDone(flow.step);
  $("#next").classList.toggle("dim", !done && remaining !== 0);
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
  list.forEach((li, i) => li.classList.toggle("done", flow.isDone(steps[i])));
  $("#count").textContent = label(t.count, flow.completed);
  status();
  save();
}

function show(focus = false) {
  const i = flow.index;
  $(".card").dataset.step = flow.step;
  $("#position").textContent = (i + 1) + " / 5";
  bars.forEach((bar, k) => bar.classList.toggle("active", k <= i));
  $(".number").textContent = String(i + 1).padStart(2, "0");
  $(".icon use").setAttribute("href", ["#chain", "#x-mark", "#plane", "#x-mark", "#lock"][i]);
  $(".icon").classList.toggle("brand", i > 0 && i < 4);
  $("#tag").textContent = i === 4 ? t.unlock : label(t.tag, i + 1);
  $("#heading").textContent = label(t.headings[i]);
  $("#description").textContent = label(t.descriptions[i]);
  $(".entry").hidden = i !== 0;
  $("#action").hidden = i === 0;
  if (i) {
    $("#action").textContent = t.buttons[i];
    $("#action").href = flow.target;
  } else {
    $("#action").removeAttribute("href");
  }
  $("#back").disabled = !i;
  $("#next").disabled = i === 4;
  $(".dots").textContent = steps.map((_, k) => k === i ? "●" : "○").join("");
  progress();
  if (focus) $("#heading").focus({ preventScroll: true });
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
  if (flow.index === 4) return;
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

function animateSky() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const sky = $(".sky");
  for (let i = 0; i < 54; i++) {
    const box = i < 9;
    const particle = document.createElement(box ? "i" : "span");
    if (box) {
      particle.style.setProperty("--size", (14 + i * 7 % 30) + "px");
    } else {
      particle.textContent = i % 3 ? "●" : "❄";
      particle.style.fontSize = (i % 3 ? 6 + Math.random() * 7 : 14 + Math.random() * 10) + "px";
      particle.style.setProperty("--dx", (Math.random() * 80 - 40) + "px");
    }
    particle.style.left = (box ? 3 + 11 * i : Math.random() * 97) + "%";
    particle.style.animationDuration = (box ? 16 + i * 5 % 14 : 7 + Math.random() * 9) + "s";
    particle.style.animationDelay = -(box ? i * 4 : Math.random() * 16) + "s";
    sky.append(particle);
  }
}

translate();
show();
animateSky();
