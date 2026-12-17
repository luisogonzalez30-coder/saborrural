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
const MAP = { "sr-terraza-banner.jpg": "../terraza.jpg", "sr-encargo-corazon.jpg": "torta-mariposas-rosa", "sr-obra-oreo.jpg": "torta-oreo", "sr-obra-corazon-rojo.jpg": "torta-corazon-roja",
  "sr-obra-cafe-brownie.jpg": "brownie-cafe", "sr-obra-lucuma.jpg": "torta-almendras", "sr-obra-lazo.jpg": "torta-cafe-lazo", "sr-obra-pistacho.jpg": "tarta-pistacho-chocolate",
  "sr-obra-corazon-rosas.jpg": "torta-corazon-rosas", "sr-obra-frambuesa.jpg": "torta-frambuesa-manjar", "sr-obra-cumple.jpg": "torta-chocolate-manjar", "sr-g-bluey.jpg": "torta-bluey", "sr-obra-guindas.jpg": "torta-corazon-burdeos", "sr-tartas-vitrina.jpg": "vitrina-tartas", "sr-torta-mariposas.jpg": "torta-mariposas-rosa",
  "sr-cook-limon.jpg": "cookie-limon-amapola", "sr-cook-pistacho.jpg": "cookie-pistacho-b", "sr-cook-pistacho2.jpg": "cookie-pistacho-b", "sr-cook-marshmallow.jpg": "cookie-smores", "sr-cook-oreo.jpg": "cookie-oreo" };
fs.mkdirSync("public/img/old", { recursive: true }); fs.mkdirSync("public/old", { recursive: true });
const SKIP = /(como-encargar|navidad)/;
for (const f of fs.readdirSync("public/img/old")) if (SKIP.test(f)) fs.rmSync("public/img/old/" + f);
for (const f of fs.readdirSync(T + "archivos")) if (!SKIP.test(f)) fs.copyFileSync(T + "archivos/" + f, "public/img/old/" + f);
for (const f of fs.readdirSync(T + "assets")) fs.copyFileSync(T + "assets/" + f, "public/old/" + f);
for (const [k, v] of Object.entries(MAP)) fs.copyFileSync(v.startsWith("../") ? "public/img/" + v.slice(3) : "public/img/g/" + v + ".jpg", "public/img/old/" + k);
// el resto de las fotos propias (public/img/g) que aún no estaban en la galería "Conoce nuestro trabajo"
const EXTRA = [
  ["torta-novios", "Tortas de novios", "Torta de novios", "Torta rectangular con figuras de novios y bordes de crema.", "Quiero una torta de novios."],
  ["torta-roja-perlas", "Tortas corazón", "Corazón rojo con perlas doradas", "Corazón de crema roja con perlas y detalles dorados.", "Quiero una torta corazón roja con perlas doradas."],
  ["torta-mariposas-rosa", "Tortas de crema", "Mariposas rosa", "Crema rosa con mariposas y perlas.", "Quiero una torta rosa con mariposas."],
  ["torta-amarilla-dorada", "Tortas de crema", "Amarillo y dorado", "Crema blanca con trazos amarillos y esferas doradas.", "Quiero una torta amarilla y dorada."],
  ["torta-azul-amarilla", "Tortas de crema", "Azul y amarillo", "Crema blanca con rosetas azules y amarillas.", "Quiero una torta azul y amarilla."],
  ["torta-nuez-caramelizada", "Tortas de crema", "Nuez caramelizada", "Crema con goteo de chocolate y nuez caramelizada.", "Quiero una torta con nuez caramelizada."],
  ["torta-rosetas", "Tortas de crema", "Rosetas de colores", "Rosetas de crema rosa, celeste y lila.", "Quiero una torta de rosetas de colores."],
  ["tarta-limon-frambuesa", "Tartas y postres", "Tarta de limón y frambuesa", "Merengue, limón y frambuesa sobre masa quebrada.", ""],
  ["vitrina-tartas", "Tartas y postres", "Nuestra vitrina", "Tartas y postres de la vitrina del local.", ""],
  ["cookie-oreo", "Cookies", "Cookie Oreo", "Cookie grande con trozos de Oreo.", ""],
  ["cookie-pistacho-b", "Cookies", "Cookie de pistacho", "", ""],
  ["cookie-smores", "Cookies", "Cookie s'mores", "Cookie con chocolate y marshmallow.", ""],
  ["cookie-limon-amapola", "Cookies", "Cookie de limón y amapola", "", ""],
];
for (const [f] of EXTRA) fs.copyFileSync("public/img/g/" + f + ".jpg", "public/img/old/sr-x-" + f + ".jpg");
const AVAIL = new Set(fs.readdirSync("public/img/old"));
const out = []; const arguments_page = (k) => k.startsWith("p_");
const ORDER = [{ key: 'header', def: { type: 'sr-header' } }, ...idx.order.flatMap((k) => (k === 'hero' ? [{ key: k, def: idx.sections[k] }, { key: 'explora', def: { type: 'sr-explora' } }, { key: 'visitanos', def: { type: 'sr-visitanos' } }] : [{ key: k, def: idx.sections[k] }])), { key: 'footer', def: { type: 'sr-footer' } }];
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
  if (def.type === "sr-trabajo") for (const [f, group, title, text, pick] of EXTRA) blocks0.push({ id: "x-" + f, type: "obra", settings: { file: "sr-x-" + f + ".jpg", group, title, text, pick }, shopify_attributes: "" });
  const blocks = blocks0;
  let html = await e.parseAndRender(body, { section: { id: key, settings, blocks }, routes: { root_url: "/" }, shop: { name: "Sabor Rural" } });
  const css = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join("\n");
  const js = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join("\n;\n");
  html = html.replace(/<style[^>]*>[\s\S]*?<\/style>/g, "").replace(/<script[^>]*>[\s\S]*?<\/script>/g, "");
  const fix = (t) => t.replace(/<link[^>]*(fonts\.googleapis|fonts\.gstatic)[^>]*>\s*/g, "").replaceAll("/#trabajo", "/galeria").replaceAll("/#encargos", "/tortas").replaceAll("/#novios", "/novios").replaceAll("/#cookies", "/cookies").replaceAll("/#kuchen", "/kuchen").replaceAll("/#cafe", "/cafe").replaceAll("/#llegar", "/visitanos").replaceAll("href=\"#encargos\"", "href=\"/tortas\"").replaceAll("/pages/talleres", "/talleres").replaceAll("/#talleres", "/talleres").replaceAll("/pages/carta", "/carta").replaceAll("/pages/gift-cards", "/gift-cards").replaceAll("/pages/tortas", "/tortas").replaceAll("/collections/", "/carta#").replaceAll("target=\"_blank\" rel=\"noopener\"", "");
  const jsOut = def.type === "sr-header" ? js.replace(/if \(!\(touch[^\n]*return;/, "") : js;
  let rec = { key, type: def.type, html: fix(html), css, js: jsOut };
  if (key === "kuchen") rec.js = "";
  if (key === "kuchen") rec.html = rec.html.replace(/<p class="kc-gh">1[\s\S]*?(?=<p class="kc-fine">)/, '<a class="kc-go" href="/kuchen" style="text-decoration:none"><span>Cotizar mi kuchen</span></a>\n          ');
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
