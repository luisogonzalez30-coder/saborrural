// Renderiza las secciones del tema Shopify (tema-v12/) a HTML estático para la home de Next.
// Uso: node scripts/portar-tema.mjs   (genera src/generated/home.json; se versiona el resultado)
import { Liquid } from "liquidjs"; import fs from "fs"; import path from "path";
const T = path.resolve("../tema-v12") + "/";
const e = new Liquid({ root: [T + "sections", T + "snippets"], extname: ".liquid", strictFilters: false, strictVariables: false, globals: { routes: { root_url: "/" }, shop: { name: "Sabor Rural" } } });
e.registerFilter("file_url", (f) => "/img/old/" + f); e.registerFilter("asset_url", (f) => "/old/" + f);
e.registerFilter("stylesheet_tag", () => ""); e.registerFilter("image_url", (f) => f); e.registerFilter("t", (k) => k);
e.registerFilter("json", (v) => JSON.stringify(v)); e.registerFilter("url_encode", (v) => encodeURIComponent(v));
e.registerFilter("money", (v) => v); e.registerFilter("c", (v) => v); e.registerFilter("document", (v) => v);
const raw = fs.readFileSync(T + "templates/index.json", "utf8"); const idx = JSON.parse(raw.slice(raw.indexOf("{")));
// fotos originales que ya no existen en el repo -> fotos propias equivalentes (public/img/g)
const MAP = { "sr-terraza-banner.jpg": "../terraza.jpg", "sr-encargo-corazon.jpg": "../navidad-torta.jpg", "sr-obra-oreo.jpg": "torta-oreo", "sr-obra-corazon-rojo.jpg": "torta-corazon-roja",
  "sr-obra-cafe-brownie.jpg": "brownie-cafe", "sr-obra-lucuma.jpg": "torta-almendras", "sr-obra-lazo.jpg": "torta-cafe-lazo", "sr-obra-pistacho.jpg": "tarta-pistacho-chocolate",
  "sr-obra-corazon-rosas.jpg": "torta-corazon-rosas", "sr-obra-frambuesa.jpg": "torta-frambuesa-manjar", "sr-obra-cumple.jpg": "torta-chocolate-manjar", "sr-g-bluey.jpg": "torta-bluey", "sr-obra-guindas.jpg": "torta-corazon-burdeos", "sr-tartas-vitrina.jpg": "vitrina-tartas", "sr-torta-mariposas.jpg": "torta-mariposas-rosa",
  "sr-cook-limon.jpg": "cookie-limon-amapola", "sr-cook-pistacho.jpg": "cookie-pistacho-b", "sr-cook-pistacho2.jpg": "cookie-pistacho-b", "sr-cook-marshmallow.jpg": "cookie-smores", "sr-cook-oreo.jpg": "cookie-oreo" };
fs.mkdirSync("public/img/old", { recursive: true }); fs.mkdirSync("public/old", { recursive: true });
const SKIP = /(como-encargar|navidad)/;
for (const f of fs.readdirSync("public/img/old")) if (SKIP.test(f)) fs.rmSync("public/img/old/" + f);
for (const f of fs.readdirSync(T + "archivos")) if (!SKIP.test(f)) fs.copyFileSync(T + "archivos/" + f, "public/img/old/" + f);
for (const f of fs.readdirSync(T + "assets")) fs.copyFileSync(T + "assets/" + f, "public/old/" + f);
for (const [k, v] of Object.entries(MAP)) fs.copyFileSync(v.startsWith("../") ? "public/img/" + v.slice(3) : "public/img/g/" + v + ".jpg", "public/img/old/" + k);
const AVAIL = new Set(fs.readdirSync("public/img/old"));
const out = []; const arguments_page = (k) => k.startsWith("p_");
const ORDER = [{ key: 'header', def: { type: 'sr-header' } }, ...idx.order.map((k) => ({ key: k, def: idx.sections[k] })), { key: 'footer', def: { type: 'sr-footer' } }];
const tpl = (n) => JSON.parse(fs.readFileSync(T + "templates/page." + n + ".json", "utf8").replace(/^[^{]*/, "")).sections.main;
const PAGES = [{ key: "p_talleres", def: tpl("talleres") }, { key: "p_tortas", def: tpl("tortas") }, { key: "p_gift", def: tpl("gift-cards") }];
const pagesOut = {};
for (const { key, def } of [...ORDER, ...PAGES.map((p) => ({ ...p, page: true }))]) {
  if (def.type === 'sr-navidad') continue; // sección de temporada: omitida en la home nueva
  const f = T + "sections/" + def.type + ".liquid";
  const extra = "theme-extra/" + def.type + ".html";
  if (!fs.existsSync(f) && fs.existsSync(extra)) { out.push({ key, type: def.type, html: fs.readFileSync(extra, "utf8").replaceAll("target=\"_blank\" rel=\"noopener\"", ""), css: "", js: "" }); continue; }
  if (!fs.existsSync(f)) { console.log("falta sección:", def.type); continue; }
  const src = fs.readFileSync(f, "utf8");
  const sch = JSON.parse(src.match(/{%\s*schema\s*%}([\s\S]*?){%\s*endschema\s*%}/)[1]);
  const body = src.replace(/{%\s*schema\s*%}[\s\S]*?{%\s*endschema\s*%}/, "");
  const settings = {}; for (const s of sch.settings || []) if (s.default !== undefined) settings[s.id] = s.default;
  Object.assign(settings, def.settings || {});
  let blocks0 = (def.block_order || Object.keys(def.blocks || {})).map((id) => ({ id, type: def.blocks[id].type, settings: def.blocks[id].settings || {}, shopify_attributes: "" }));
  blocks0 = blocks0.filter((b) => !b.settings.file || AVAIL.has(b.settings.file));
  if (def.type === "sr-trabajo") blocks0.push({ id: "bluey", type: "obra", settings: { file: "sr-g-bluey.jpg", group: "Tortas infantiles", title: "Bluey", text: "Diseño personalizado: tú eliges tema, colores y mensaje.", pick: "Quiero una torta de Bluey." } });
  const blocks = blocks0;
  let html = await e.parseAndRender(body, { section: { id: key, settings, blocks }, routes: { root_url: "/" }, shop: { name: "Sabor Rural" } });
  const css = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join("\n");
  const js = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join("\n;\n");
  html = html.replace(/<style[^>]*>[\s\S]*?<\/style>/g, "").replace(/<script[^>]*>[\s\S]*?<\/script>/g, "");
  const fix = (t) => t.replace(/<link[^>]*(fonts\.googleapis|fonts\.gstatic)[^>]*>\s*/g, "").replaceAll("/pages/talleres", "/talleres").replaceAll("/#talleres", "/talleres").replaceAll("/pages/carta", "/carta").replaceAll("/pages/gift-cards", "/gift-cards").replaceAll("/pages/tortas", "/tortas").replaceAll("/collections/", "/carta#").replaceAll("target=\"_blank\" rel=\"noopener\"", "");
  const jsOut = def.type === "sr-header" ? js.replace(/if \(!\(touch[^\n]*return;/, "") : js;
  let rec = { key, type: def.type, html: fix(html), css, js: jsOut };
  if (key === "kuchen") rec.js = "";
  if (key === "kuchen") rec.html = rec.html.replace(/<p class="kc-gh">1[\s\S]*?(?=<p class="kc-fine">)/, '<a class="kc-go" href="/kuchen" style="text-decoration:none"><span>Elige tu kuchen y pide tu cotización</span></a>\n          ');
  if (key === "p_tortas") {
    let h = rec.html.replace(/<div class="tl-vid"[\s\S]*?<\/div>\s*(?=<\/div>\s*<\/section>)/, "");
    const a = h.indexOf('<section class="tl-hero"'), b = h.indexOf('<div class="tl-w" id="tl-pasos">'), c = h.indexOf('<section class="tl-insp"');
    const d = h.lastIndexOf("</div>", h.lastIndexOf("</div>") - 1);
    rec = { key, type: def.type, css, js: "", pre: h.slice(a, b), post: h.slice(c, d) };
  }
  if (key === "p_gift") {
    const h = rec.html, a = h.indexOf('<section'), b = h.indexOf('<ol class="gp-steps">'), b0 = h.lastIndexOf('<div class="gp-wrap">', b), c = h.lastIndexOf("</div>", h.indexOf("</section>"));
    rec = { key, type: def.type, css, js: "", pre: h.slice(a, b0), post: h.slice(b, c) };
  }
  if (arguments_page(key)) pagesOut[key] = rec; else out.push(rec);
}
fs.writeFileSync("src/generated/home.json", JSON.stringify(out)); fs.writeFileSync("src/generated/pages.json", JSON.stringify(pagesOut));
const imgs = new Set(out.flatMap((s) => [...s.html.matchAll(/\/img\/old\/([\w.\-]+)/g)].map((m) => m[1])));
const have = new Set(fs.readdirSync(T + "archivos")); const miss = [...imgs].filter((i) => !have.has(i));
console.log("secciones:", out.map((s) => s.type).join(", ")); console.log("imágenes usadas:", imgs.size, "· faltan:", miss.length); console.log(miss.join("\n"));
