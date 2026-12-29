import { example, draftKey, progressKey, parseCampaign, loadDraft, exportPage } from "./campaign.js";

const $ = selector => document.querySelector(selector);
const template = JSON.parse($("#template").textContent);
const form = $("form");
const fields = form.elements;
const offline = location.protocol === "file:";
const draft = loadDraft();
let previewUrl;

for (const [name, val] of Object.entries(draft || example)) fields[name].value = name === "x" ? "@" + val : val;
fields.mode.value = fields.post.value ? "fixed" : "visitor";
if (draft) $("#help").textContent = "Seu rascunho está salvo neste navegador.";
if (offline) {
  $("#home").hidden = true;
  $("button[value=preview]").textContent = "Testar site";
}

function clearErrors() {
  for (const el of form.querySelectorAll(".error")) el.remove();
  for (const el of form.querySelectorAll("[aria-invalid]")) {
    el.removeAttribute("aria-invalid");
    el.removeAttribute("aria-describedby");
  }
  $("#status").textContent = "";
}

function updateMode() {
  const fixed = fields.mode.value === "fixed";
  $("#post-field").hidden = !fixed;
  $("#post-hint").textContent = fixed
    ? "Todos abrem este post. O link colado na primeira etapa serve só para validar o formato."
    : "Cada visitante abre o post que colou na primeira etapa.";
}
updateMode();
form.addEventListener("input", event => {
  const field = event.target;
  if (field.name === "mode") {
    $("#post-error")?.remove();
    fields.post.removeAttribute("aria-invalid");
    fields.post.removeAttribute("aria-describedby");
  }
  field.closest("label")?.querySelector(".error")?.remove();
  field.removeAttribute("aria-invalid");
  field.removeAttribute("aria-describedby");
  $("#status").textContent = "";
});
form.addEventListener("change", updateMode);
$("#clear").addEventListener("click", () => {
  clearErrors();
  for (const key of ["x", "post", "destination"]) fields[key].value = "";
  fields.x.focus();
  $("#help").textContent = "Preencha os campos e teste a página antes de baixar.";
});

function showErrors(errors) {
  for (const [name, message] of Object.entries(errors)) {
    const input = fields[name];
    const error = document.createElement("span");
    error.textContent = message;
    error.className = "error";
    error.id = name + "-error";
    input.setAttribute("aria-invalid", "true");
    input.setAttribute("aria-describedby", error.id);
    input.closest("label").append(error);
  }
  $("[aria-invalid]").focus();
}

form.addEventListener("submit", event => {
  event.preventDefault();
  clearErrors();
  const values = Object.fromEntries(new FormData(form));
  if (values.mode === "visitor") values.post = "";
  const { value, errors } = parseCampaign(values);
  if (errors) return showErrors(errors);

  let saved = false;
  try {
    localStorage.setItem(draftKey, JSON.stringify(value));
    localStorage.removeItem(progressKey + "demo");
    saved = true;
  } catch { /* Ainda é possível baixar e conferir o arquivo. */ }

  const test = event.submitter?.value === "preview";
  if (test && !offline && saved) {
    location.href = "./index.html";
    return;
  }

  const html = exportPage(template, value);
  const link = document.createElement("a");
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
  link.href = previewUrl;
  if (test) {
    link.target = "_blank";
    link.rel = "noopener";
  } else {
    link.download = "index.html";
  }
  document.body.append(link);
  link.click();
  link.remove();
  $("#status").textContent = test
    ? "Prévia aberta em outra aba."
    : "O index.html está pronto. Ele contém o site completo, sem o configurador.";
});
