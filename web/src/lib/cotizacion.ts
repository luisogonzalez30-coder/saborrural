import { clp, fechaLarga, waLink } from "./format";

export interface QuoteLine { name: string; detail?: string; qty: number; unit: number }
export interface Quote {
  title: string;                       // "Torta por encargo", "Kuchen y tartas", "Gift card"
  lines: QuoteLine[];
  customer: { name: string; phone: string; email?: string };
  pickup?: { date: string; slot: string };
  notes?: string;
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Fecha y hora actuales en Chile (para folio y fecha de emisión). */
function nowCL() {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Santiago", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { iso: `${p.year}-${p.month}-${p.day}`, hm: `${p.hour}:${p.minute}`, folio: `${p.year.slice(2)}${p.month}${p.day}-${p.hour}${p.minute}` };
}

export const quoteTotal = (q: Quote) => q.lines.reduce((a, l) => a + l.unit * l.qty, 0);

/** Texto de la cotización formal, listo para WhatsApp (negritas con *). */
export function quoteText(q: Quote): string {
  const t = nowCL();
  const total = quoteTotal(q);
  const out: string[] = [
    "*COTIZACIÓN · SABOR RURAL*",
    "Cafetería y pastelería · Ruta J-60 km 95, Licantén",
    "",
    `*N°:* COT-${t.folio}`,
    `*Emitida:* ${fechaLarga(t.iso)}, ${t.hm} hrs`,
    `*Servicio:* ${q.title}`,
    "",
    "*CLIENTE*",
    `Nombre: ${q.customer.name.trim()}`,
    `Teléfono: ${q.customer.phone.trim()}`,
  ];
  if (q.customer.email?.trim()) out.push(`Correo: ${q.customer.email.trim()}`);
  out.push("", "*DETALLE*");
  q.lines.forEach((l, i) => {
    out.push(`${i + 1}. ${l.name}${l.detail ? ` (${l.detail})` : ""}`);
    out.push(`   ${l.qty} × ${clp(l.unit)} = ${clp(l.unit * l.qty)}`);
  });
  out.push("", `*TOTAL A PAGAR: ${clp(total)}* (CLP)`);
  if (q.pickup?.date) out.push("", "*RETIRO*", `${fechaLarga(q.pickup.date)}, ${q.pickup.slot} hrs`, "En el local, sin costo.");
  if (q.notes?.trim()) out.push("", "*OBSERVACIONES*", q.notes.trim());
  out.push("", "_Precios vigentes a la fecha de emisión. El pedido queda confirmado al coordinar el pago con nuestro equipo._",
    "Solicito confirmar disponibilidad y medio de pago. ¡Gracias!");
  return out.join("\n");
}

export const quoteLink = (whatsapp: string, q: Quote) => waLink(whatsapp, quoteText(q));
