import { Liquid } from "liquidjs";
import fs from "fs";
import path from "path";
import { getMenuItems, getSettings } from "./catalog";

const DIR = path.join(process.cwd(), "theme");
const engine = new Liquid({ root: [DIR], extname: ".liquid", strictFilters: false, strictVariables: false, globals: { routes: { root_url: "/" }, shop: { name: "Sabor Rural", url: "" } } });
engine.registerFilter("file_url", (f: string) => "/img/old/" + f);
engine.registerFilter("asset_url", (f: string) => "/old/" + f);
engine.registerFilter("json", (v: unknown) => JSON.stringify(v));
engine.registerFilter("url_encode", (v: string) => encodeURIComponent(v));

export interface Rendered { html: string; css: string; js: string }

function split(html: string): Rendered {
  const css = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join("\n");
  const js = [...html.matchAll(/<script(?![^>]*ld\+json)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join("\n;\n");
  const clean = html.replace(/<style[^>]*>[\s\S]*?<\/style>/g, "").replace(/<script[^>]*>[\s\S]*?<\/script>/g, "")
    .replaceAll("/pages/carta", "/carta").replaceAll("/pages/gift-cards", "/gift-cards").replaceAll("/pages/tortas", "/tortas")
    .replaceAll("/pages/talleres", "/talleres").replaceAll('target="_blank" rel="noopener"', "");
  return { html: clean, css, js };
}

// categoría de la base -> bloque del tema original
const BLOQUES: { titulo: string; nota: string; icono: string; cats: string[] }[] = [
  { titulo: "Cafés y calientes", nota: "Café de especialidad de origen Nicaragua, preparado al momento.", icono: "cafe", cats: ["Cafetería (cafés y extras)", "Bebidas calientes"] },
  { titulo: "Bebidas frías", nota: "Frías y refrescantes, preparadas al momento.", icono: "frio", cats: ["Bebidas frías", "Bebidas"] },
  { titulo: "Pastelería", nota: "Hecha desde cero, sin premezclas ni conservantes.", icono: "dulce", cats: ["Pastelería", "Snacks"] },
  { titulo: "Sándwiches", nota: "Pan fresco, ingredientes de calidad.", icono: "sandwich", cats: ["Sándwiches"] },
  { titulo: "Para compartir", nota: "Tablas para disfrutar en grupo.", icono: "compartir", cats: ["Tablas para compartir"] },
];

/** La carta del tema Shopify, alimentada con los precios de Supabase. */
export async function renderCarta(): Promise<Rendered> {
  const [items, s] = await Promise.all([getMenuItems("carta"), getSettings()]);
  const blocks = BLOQUES.map((b, i) => {
    const mine = items.filter((it) => b.cats.includes(it.category));
    const products = mine.map((it) => ({ handle: it.slug, title: it.name, description: it.description, price: (it.price ?? 0) * 100, available: false, tags: [], has_only_default_variant: true, price_varies: false, variants: [] }));
    const orden = b.cats.map((c) => "# " + c + "\n" + mine.filter((it) => it.category === c).map((it) => it.slug).join("\n")).join("\n");
    return { id: "cat" + (i + 1), type: "categoria", settings: { titulo: b.titulo, nota: b.nota, icono: b.icono, coleccion: { products }, orden }, shopify_attributes: "" };
  });
  const src = fs.readFileSync(path.join(DIR, "sr-menu.liquid"), "utf8").replace(/{%\s*schema\s*%}[\s\S]*?{%\s*endschema\s*%}/, "");
  const settings = {
    eyebrow: "Sabor Rural · Licantén", titulo_a: "La", titulo_b: "carta",
    bajada: "Café de especialidad de origen Nicaragua, pastelería hecha desde cero, sándwiches y tablas para compartir.",
    horario_semana: "Lun a vie · 9:00 a 21:00", horario_finde: "Sáb y dom · 14:00 a 21:00", hora_semana: "9:00 a 21:00", hora_finde: "14:00 a 21:00",
    pagos: "Aceptamos todos los medios de pago.", referencia: "A 9 km de Licantén, a mano derecha de la carretera y a orilla de camino.",
    whatsapp: s.whatsapp, maps_url: s.maps_url, direccion: s.address,
  };
  const html = await engine.parseAndRender(src, { section: { id: "main", settings, blocks }, routes: { root_url: "/" } });
  return split(html);
}
