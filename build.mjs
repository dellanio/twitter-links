import { build } from "esbuild";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { example, exportPage, parseCampaign } from "./src/campaign.js";

const read = path => readFile(path, "utf8");
const font = (await readFile("assets/archivo.woff2")).toString("base64");
const license = await read("assets/Archivo-OFL.txt");
const logo = await read("src/logo.html");
const lock = (await readFile("assets/cadeado.webp")).toString("base64");
const styles = (await read("src/shared.css")).replace("%%FONT%%", font);

async function bundle(page) {
  const result = await build({
    entryPoints: ["src/" + page + ".js"],
    bundle: true, minify: true, target: "es2020", write: false, charset: "utf8"
  });
  const style = styles + "\n" + await read("src/" + page + ".css");
  const script = result.outputFiles[0].text;
  return (await read("src/" + page + ".html"))
    .replace("%%LOGO%%", () => logo)
    .replace("%%LOCK%%", lock)
    .replace("%%STYLE%%", () => "/*\n" + license + "\n*/\n" + style)
    .replace("%%SCRIPT%%", () => script);
}
const editor = `<a class="tool" id="editor" href="./configurar.html">
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2" aria-hidden="true">
    <path d="M3 7h5m5 0h8M3 17h9m5 0h4"/><circle cx="10" cy="7" r="2.5"/><circle cx="15" cy="17" r="2.5"/>
  </svg><span>Configurar</span></a>`;
const { value: defaults, errors } = parseCampaign(example);
if (errors) throw new Error(JSON.stringify(errors));
const app = await bundle("page");
const standalone = app.replace("%%EDITOR%%", "");
await mkdir("generated", { recursive: true });
await writeFile("generated/campaign.html", standalone);
await mkdir("production", { recursive: true });
await writeFile("production/404.html", '<!doctype html><meta charset="utf-8"><title>404</title>Página indisponível.');
const demo = exportPage(app.replace("%%EDITOR%%", editor), defaults);
const encodedTemplate = JSON.stringify(standalone).replaceAll("<", "\\u003c");
const setup = (await bundle("configurar")).replace("%%TEMPLATE%%", () => encodedTemplate);
await mkdir("dist", { recursive: true });
await writeFile("dist/index.html", demo);
await writeFile("dist/configurar.html", setup);
console.log("Prévia e configurador gravados em dist/");
