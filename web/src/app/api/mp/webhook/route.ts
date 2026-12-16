import { NextResponse } from "next/server";
import { fetchPayment } from "@/lib/mercadopago";
import { serviceClient } from "@/lib/supabase/service";

export const runtime = "nodejs";

/**
 * Mercado Pago avisa con el id del pago; NO confiamos en el cuerpo: consultamos el pago
 * directo a la API de MP y solo marcamos "pagado" si está aprobado y el monto coincide.
 */
export async function POST(req: Request) {
  const url = new URL(req.url);
  const secret = process.env.MP_WEBHOOK_SECRET;
  if (secret && url.searchParams.get("secret") !== secret) return NextResponse.json({ ok: false }, { status: 401 });

  let paymentId = url.searchParams.get("data.id") ?? (url.searchParams.get("topic") === "payment" ? url.searchParams.get("id") : null);
  let type = url.searchParams.get("type") ?? url.searchParams.get("topic");
  try {
    const body = await req.json();
    paymentId = paymentId ?? body?.data?.id?.toString() ?? null;
    type = type ?? body?.type ?? null;
  } catch { /* cuerpo vacío en notificaciones IPN antiguas */ }

  if (type !== "payment" || !paymentId) return NextResponse.json({ ok: true }); // otros eventos: ignorar

  try {
    const pay = await fetchPayment(paymentId);
    if (!pay.external_reference) return NextResponse.json({ ok: true });
    const db = serviceClient();
    const { data: order } = await db.from("orders").select("id,total,status").eq("id", pay.external_reference).maybeSingle();
    if (!order) return NextResponse.json({ ok: true });

    if (pay.status === "approved" && pay.currency_id === "CLP" && Math.round(pay.transaction_amount) === order.total) {
      if (order.status === "pendiente_pago")
        await db.from("orders").update({ status: "pagado", mp_payment_id: String(pay.id) }).eq("id", order.id);
    } else {
      await db.from("orders").update({ mp_payment_id: String(pay.id) }).eq("id", order.id);
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[mp webhook]", e);
    return NextResponse.json({ ok: false }, { status: 500 }); // MP reintenta
  }
}

export const GET = () => NextResponse.json({ ok: true });
