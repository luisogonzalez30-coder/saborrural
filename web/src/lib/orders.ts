import "server-only";
import { serviceClient } from "./supabase/service";
import { todayCL, addDays, isIsoDate, slotsFor } from "./dates";
import type { OrderRequest, OrderKind } from "./types";

export class OrderError extends Error {
  constructor(message: string, public status = 400) { super(message); }
}

interface Line { description: string; unit_price: number; qty: number }
export interface PricedOrder {
  kind: OrderKind; lines: Line[]; total: number;
  customer: { name: string; phone: string; email: string | null };
  pickup_date: string | null; pickup_slot: string | null; notes: string;
}

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const phoneOk = (p: string) => /^\+?[0-9 ()-]{8,20}$/.test(p);
const emailOk = (e: string) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e);

/**
 * Valida la solicitud y calcula los precios SIEMPRE desde la base de datos.
 * El navegador solo manda identificadores (sabor, personas, slug, cantidad).
 */
export async function priceOrder(req: OrderRequest): Promise<PricedOrder> {
  if (req.website) throw new OrderError("Solicitud inválida"); // honeypot
  if (!["torta", "tarta_entera", "gift_card"].includes(req.kind)) throw new OrderError("Tipo de pedido inválido");

  const name = str(req.customer?.name, 120);
  const phone = str(req.customer?.phone, 20);
  const emailRaw = str(req.customer?.email, 160);
  if (name.length < 2) throw new OrderError("Escribe tu nombre.");
  if (!phoneOk(phone)) throw new OrderError("Escribe un teléfono válido.");
  if (emailRaw && !emailOk(emailRaw)) throw new OrderError("El correo no es válido.");

  const db = serviceClient();
  const { data: sData, error: sErr } = await db.from("settings").select("key,value");
  if (sErr) throw new OrderError("No pudimos leer la configuración.", 500);
  const S = Object.fromEntries((sData ?? []).map((r) => [r.key, r.value])) as Record<string, any>;

  const lines: Line[] = [];
  let pickup_date: string | null = null;
  let pickup_slot: string | null = null;

  if (req.kind === "torta") {
    const people = Number(req.cake?.people);
    const flavorSlug = str(req.cake?.flavor, 80);
    if (!Number.isInteger(people) || people <= 0) throw new OrderError("Elige para cuántas personas.");
    if (people > (S.cake_max_people ?? 40)) throw new OrderError("Para más de 40 personas cotizamos por WhatsApp.");
    const { data: fl } = await db.from("cake_flavors").select("name,tier,available").eq("slug", flavorSlug).maybeSingle();
    if (!fl || !fl.available) throw new OrderError("Ese sabor no está disponible.");
    const { data: pr } = await db.from("cake_prices").select("price").eq("tier", fl.tier).eq("people", people).maybeSingle();
    if (!pr) throw new OrderError("Ese tamaño no está disponible.");
    lines.push({ description: `Torta ${fl.name} · ${people} personas`, unit_price: pr.price, qty: 1 });
  } else {
    const items = Array.isArray(req.items) ? req.items.slice(0, 20) : [];
    if (!items.length) throw new OrderError("Elige al menos un producto.");
    const slugs = [...new Set(items.map((i) => str(i.slug, 80)))];
    const kind = req.kind === "tarta_entera" ? "tarta_entera" : "gift_card";
    const { data: rows } = await db.from("menu_items").select("slug,name,price,available").eq("kind", kind).in("slug", slugs);
    const bySlug = new Map((rows ?? []).map((r) => [r.slug, r]));
    for (const it of items) {
      const row = bySlug.get(str(it.slug, 80));
      const qty = Number(it.qty);
      if (!row || !row.available || row.price == null) throw new OrderError("Un producto ya no está disponible.");
      if (!Number.isInteger(qty) || qty < 1 || qty > 10) throw new OrderError("Cantidad inválida.");
      lines.push({ description: row.name, unit_price: row.price, qty });
    }
  }

  // Fecha y horario de retiro (las gift cards no lo necesitan)
  if (req.kind !== "gift_card") {
    const date = req.pickup?.date;
    const minDays = req.kind === "torta" ? S.cake_min_days ?? 4 : S.entera_min_days ?? 2;
    if (!isIsoDate(date) || date < addDays(todayCL(), minDays))
      throw new OrderError(`La primera fecha disponible es el ${addDays(todayCL(), minDays).split("-").reverse().join("/")}.`);
    const slot = str(req.pickup?.slot, 40);
    if (!slotsFor(date, S.slots_weekday ?? [], S.slots_weekend ?? []).includes(slot))
      throw new OrderError("Elige un horario de retiro válido.");
    pickup_date = date; pickup_slot = slot;
  }

  const total = lines.reduce((a, l) => a + l.unit_price * l.qty, 0);
  return {
    kind: req.kind, lines, total, pickup_date, pickup_slot,
    customer: { name, phone, email: emailRaw || null },
    notes: str(req.notes, 600),
  };
}

export async function saveOrder(p: PricedOrder): Promise<{ id: string; number: number }> {
  const db = serviceClient();
  const { data: order, error } = await db.from("orders").insert({
    kind: p.kind, customer_name: p.customer.name, customer_phone: p.customer.phone,
    customer_email: p.customer.email, pickup_date: p.pickup_date, pickup_slot: p.pickup_slot,
    notes: p.notes, total: p.total,
  }).select("id,number").single();
  if (error || !order) throw new OrderError("No pudimos guardar el pedido.", 500);
  const { error: e2 } = await db.from("order_items").insert(p.lines.map((l) => ({ ...l, order_id: order.id })));
  if (e2) {
    await db.from("orders").delete().eq("id", order.id); // sin ítems no hay pedido
    throw new OrderError("No pudimos guardar el pedido.", 500);
  }
  return order;
}
