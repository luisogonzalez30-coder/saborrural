import { NextResponse } from "next/server";
import { OrderError, priceOrder, saveOrder } from "@/lib/orders";
import { createPreference, mpEnabled } from "@/lib/mercadopago";
import { serviceClient } from "@/lib/supabase/service";
import type { OrderRequest } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(req: Request) {
  let body: OrderRequest;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "JSON inválido" }, { status: 400 }); }

  try {
    const priced = await priceOrder(body);
    const order = await saveOrder(priced);

    // Sin Mercado Pago configurado el pedido queda "pendiente_pago" y se coordina el pago a mano.
    if (!mpEnabled()) return NextResponse.json({ orderId: order.id, url: `/pedido/${order.id}` });

    try {
      const pref = await createPreference({
        orderId: order.id, number: order.number, total: priced.total, lines: priced.lines,
        payerName: priced.customer.name, payerEmail: priced.customer.email,
      });
      await serviceClient().from("orders").update({ mp_preference_id: pref.id }).eq("id", order.id);
      return NextResponse.json({ orderId: order.id, url: pref.url });
    } catch (e) {
      console.error("[orders] preferencia MP falló", e);
      // El pedido existe: lo mandamos a la página de estado, donde puede reintentar o escribirnos.
      return NextResponse.json({ orderId: order.id, url: `/pedido/${order.id}?pago=error` });
    }
  } catch (e) {
    if (e instanceof OrderError) return NextResponse.json({ error: e.message }, { status: e.status });
    console.error("[orders]", e);
    return NextResponse.json({ error: "Error inesperado. Intenta de nuevo." }, { status: 500 });
  }
}
