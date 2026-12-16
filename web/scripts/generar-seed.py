#!/usr/bin/env python3
"""Genera supabase/seed.sql desde los datos que vivían en el tema de Shopify.
Fuentes: tema-v12/sections/sr-tortas-lista.liquid (sabores, precios, detalles) y carta.md.
Uso: python3 scripts/generar-seed.py   (desde web/)"""
import json, re, unicodedata, pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
liquid = (ROOT / "tema-v12/sections/sr-tortas-lista.liquid").read_text(encoding="utf-8")
carta = (ROOT / "carta.md").read_text(encoding="utf-8")

def norm(s): return unicodedata.normalize("NFD", s.lower()).encode("ascii", "ignore").decode()
def slug(s): return re.sub(r"[^a-z0-9]+", "-", norm(s)).strip("-")
def q(s): return "'" + str(s).replace("'", "''") + "'"

# ── Sabores y precios ──
fb = liquid.split('{%- else -%}[', 1)[1].split(']{%- endif -%}', 1)[0]
rows = json.loads("[" + fb + "]")
det = json.loads(re.search(r'id="tlDet">(\{.*?\})</script>', liquid, re.S).group(1))
SIZES = [15, 20, 25, 30, 35, 40]
tiers = {}   # tupla de precios -> n° de tier
KEYS = {"manjar": ["manjar"], "chocolate": ["chocolate"],
        "fruta": ["durazno", "piña", "frambuesa", "frutilla", "naranja"], "panqueque": ["panqueque"]}
out = ["-- Generado por scripts/generar-seed.py — no editar a mano.", "begin;"]
flavor_sql = []
for i, r in enumerate(rows):
    name, prices = r[0], tuple(r[1:])
    tier = tiers.setdefault(prices, len(tiers) + 1)
    tags = [t for t, ks in KEYS.items() if any(k in name.lower() for k in ks)]
    flavor_sql.append(f"({q(slug(name))},{q(name)},{q(det.get(norm(name), ''))},{tier},"
                      f"{'array[' + ','.join(q(t) for t in tags) + ']::text[]' if tags else chr(39)+'{}'+chr(39)+'::text[]'},{(i+1)*10})")
out.append("insert into public.cake_prices (tier,people,price) values")
out.append(",\n".join(f"({t},{p},{pr})" for pr_t, t in tiers.items() for p, pr in zip(SIZES, pr_t)))
out.append("on conflict (tier,people) do update set price = excluded.price;")
out.append("insert into public.cake_flavors (slug,name,description,tier,tags,sort) values")
out.append(",\n".join(flavor_sql))
out.append("on conflict (slug) do update set name=excluded.name, description=excluded.description, tier=excluded.tier, tags=excluded.tags, sort=excluded.sort;")

# ── Carta ──
items, cat, n = [], None, 0
for line in carta.splitlines():
    if line.startswith("## "): cat = line[3:].strip(); continue
    m = re.match(r"- (.+?) — (\$[\d.]+|precio por confirmar)\.?\s*(.*)$", line)
    if m and cat:
        n += 1
        price = None if m.group(2).startswith("precio") else int(m.group(2)[1:].replace(".", ""))
        name = m.group(1).strip(); name = name[0].upper() + name[1:]
        items.append((slug(name), "carta", cat, name, m.group(3).strip(), price, n * 10))
# tartas enteras (precios del tema; "Frambuesa miga" a 17000 es SUPUESTO: confirmar)
tartas = [("Kuchen Berries",17000),("Kuchen Frambuesa",17000),("Kuchen Frutilla",17000),("Kuchen Manzana canela",17000),
          ("Kuchen Nuez",17000),("Pie de limón",17000),("Pie de coco",17000),("Banoffee",19000),("Tarta snickers",17000),
          ("Tarta chocolate pistacho",19000),("Frambuesa miga",17000)]
for i, (nm, pr) in enumerate(tartas):
    items.append(("entera-" + slug(nm), "tarta_entera", "Tartas enteras", nm, "Tarta entera para encargo.", pr, (i+1)*10))
for i, pr in enumerate([10000, 15000, 20000, 30000]):
    items.append((f"gift-card-{pr}", "gift_card", "Gift cards", f"Gift card ${pr:,}".replace(",", "."),
                  "Regalo canjeable en Sabor Rural.", pr, (i+1)*10))
out.append("insert into public.menu_items (slug,kind,category,name,description,price,sort) values")
out.append(",\n".join(f"({q(s)},{q(k)},{q(c)},{q(nm)},{q(d)},{'null' if p is None else p},{o})" for s,k,c,nm,d,p,o in items))
out.append("on conflict (slug) do update set category=excluded.category, name=excluded.name, description=excluded.description, price=excluded.price, sort=excluded.sort;")

# ── Parámetros ──
settings = {
  "whatsapp": "56992101764",
  "address": "Ruta J-60 km 95, Licantén",
  "maps_url": "https://www.google.com/maps/dir/?api=1&destination=Ruta+J-60+km+95%2C+Licant%C3%A9n%2C+Chile",
  "instagram": "sabor_rural",
  "hours_text": "Lunes a viernes 9:00 – 21:00 · Sábado y domingo 14:00 – 21:00",
  "cake_min_days": 4,
  "entera_min_days": 2,
  "slots_weekday": ["9:00 a 12:00","12:00 a 15:00","15:00 a 18:00","18:00 a 21:00"],
  "slots_weekend": ["14:00 a 17:00","17:00 a 21:00"],
  "cake_max_people": 40,
}
out.append("insert into public.settings (key,value) values")
out.append(",\n".join(f"({q(k)},{q(json.dumps(v, ensure_ascii=False))}::jsonb)" for k, v in settings.items()))
out.append("on conflict (key) do update set value = excluded.value;")
out.append("commit;")
dest = ROOT / "web/supabase/seed.sql"
dest.write_text("\n".join(out) + "\n", encoding="utf-8")
print(f"{len(rows)} sabores, {len(tiers)} grupos de precio, {len(items)} ítems de carta/tartas/gift → {dest}")
