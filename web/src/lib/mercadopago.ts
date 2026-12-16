import "server-only";

// MP_API_URL solo se usa en pruebas locales contra un simulador; en producción no se define.
const API = process.env.MP_API_URL ?? "https://api.mercadopago.com";
const token = () => process.env.MP_ACCESS_TOKEN;
export const mpEnabled = () => Boolean(token());
export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

interface PrefInput {
  orderId: string; number: number; total: number; payerName: string; payerEmail?: string | null;
  lines: { description: string; unit_price: number; qty: number }[];
}

/** Crea una preferencia de Checkout Pro (pago en el sitio de Mercado Pago) y devuelve su URL. */
export async function createPreference(i: PrefInput): Promise<{ id: string; url: string }> {
  const base = siteUrl();
  const secret = process.env.MP_WEBHOOK_SECRET;
  const res = await fetch(`${API}/checkout/preferences`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token()}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      items: i.lines.map((l) => ({
        title: l.description, quantity: l.qty, unit_price: l.unit_price, currency_id: "CLP",
      })),
      external_reference: i.orderId,
      statement_descriptor: "SABOR RURAL",
      payer: { name: i.payerName, ...(i.payerEmail ? { email: i.payerEmail } : {}) },
      back_urls: { success: `${base}/pedido/${i.orderId}`, pending: `${base}/pedido/${i.orderId}`, failure: `${base}/pedido/${i.orderId}` },
      auto_return: "approved",
      notification_url: `${base}/api/mp/webhook${secret ? `?secret=${encodeURIComponent(secret)}` : ""}`,
    }),
  });
  if (!res.ok) throw new Error(`Mercado Pago ${res.status}: ${await res.text()}`);
  const j = (await res.json()) as { id: string; init_point: string };
  return { id: j.id, url: j.init_point };
}

export interface MpPayment { id: number; status: string; external_reference: string | null; transaction_amount: number; currency_id: string }

export async function fetchPayment(id: string): Promise<MpPayment> {
  const res = await fetch(`${API}/v1/payments/${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${token()}` }, cache: "no-store",
  });
  if (!res.ok) throw new Error(`Mercado Pago ${res.status}`);
  return res.json();
}
