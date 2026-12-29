// Valores de exemplo do editor. O arquivo exportado contém somente a campanha escolhida.
export const example = {
  x: "dellanioz",
  post: "",
  destination: "https://example.com/",
  returnSeconds: 6,
  nextSeconds: 8,
  language: "pt"
};

export const languages = ["pt", "en", "es", "fr", "hi"];

const profilePattern = /^(?:(?:https?:\/\/)?(?:www\.|mobile\.)?(?:x|twitter)\.com\/|@)?(\w{1,15})\/?(?:[?#]\S*)?$/i;
const postPattern = /^(?:https?:\/\/)?(?:www\.|mobile\.)?(?:x|twitter)\.com\/((?:\w+\/){1,2}status\/\d+)(?:[/?#]\S*)?$/i;

// A URL, inclusive quando digitada sem protocolo, só pode abrir um post no X.
// Descartamos parâmetros de compartilhamento e sufixos como /photo/1.
export function postUrl(value) {
  const path = typeof value === "string" && value.trim().match(postPattern)?.[1];
  return path ? "https://x.com/" + path : "";
}

function webUrl(value) {
  try {
    const url = new URL(value);
    if (!["https:", "http:"].includes(url.protocol) || url.username || url.password) return null;
    return url;
  } catch {
    return null;
  }
}

// Entradas do formulário e dados do armazenamento passam pela mesma validação.
export function parseCampaign(fields) {
  const errors = {};
  const x = String(fields.x ?? "").trim().match(profilePattern)?.[1];
  if (!x) errors.x = "Informe um @ ou o link de um perfil do X.";
  const post = fields.post === "" ? "" : postUrl(fields.post);
  if ((fields.mode === "fixed" || fields.post !== "") && !post) errors.post = "Use um link como https://x.com/perfil/status/123.";
  const destination = webUrl(fields.destination);
  if (!destination) errors.destination = "Informe um link completo com https:// ou http://.";
  const returnSeconds = Number(fields.returnSeconds);
  const nextSeconds = Number(fields.nextSeconds);
  for (const [name, seconds] of Object.entries({ returnSeconds, nextSeconds })) {
    if (!Number.isSafeInteger(seconds) || seconds < 1 || seconds > 86400) {
      errors[name] = "Use de 1 a 86.400 segundos inteiros.";
    }
  }
  if (nextSeconds < returnSeconds) errors.nextSeconds = "O segundo tempo deve ser igual ou maior que o primeiro.";
  if (!languages.includes(fields.language)) errors.language = "Escolha um idioma.";
  if (Object.keys(errors).length) return { errors };
  return { value: {
    x, post, destination: destination.href,
    returnSeconds, nextSeconds, language: fields.language
  }};
}

export const draftKey = "social-drop:campaign:v2";
export const progressKey = "social-drop:progress:v2:";

export function loadDraft() {
  try {
    const current = localStorage.getItem(draftKey);
    const data = JSON.parse(current || localStorage.getItem("social-drop:campaign:v1"));
    // Migra somente os valores de exemplo antigos. Perfis e posts personalizados permanecem.
    if (!current && data) {
      if (data.x === "Extin_69") data.x = example.x;
      if (postUrl(data.post).endsWith("/status/2136798704686535067")) data.post = example.post;
    }
    return data && parseCampaign(data).value;
  } catch {
    return null;
  }
}

// Mantém valores do usuário como dados mesmo que contenham tags ou aspas.
export function exportPage(template, campaign) {
  const data = JSON.stringify(campaign).replaceAll("<", "\\u003c");
  return template.replace("%%CAMPAIGN%%", () => data);
}
