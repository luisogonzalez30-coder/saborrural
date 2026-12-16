import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Shell } from "@/components/Shell";
import { getSettings } from "@/lib/catalog";
import { serviceClient } from "@/lib/supabase/service";
import { clp, fechaLarga, waLink } from "@/lib/format";
import type { Order } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Estado de tu pedido", robots: { index: false } };

const TXT: Record<string, string> = {
  pendiente_pago: "Pendiente de pago", pagado: "Pagado ✔", en_preparacion: "En preparación",
  listo: "Listo para retirar", entregado: "Entregado", cancelado: "Cancelado",
};

export default async function Pedido({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ pago?: string }> }) {
  const { id } = await params; const { pago } = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { data } = await serviceClient().from("orders").select("*, order_items(*)").eq("id", id).maybeSingle();
  if (!data) notFound();
  const o = data as Order; const s = await getSettings();
  const ayuda = waLink(s.whatsapp, `Hola Sabor Rural, consulto por mi pedido #${o.number} (${clp(o.total)}).`);
  return (
    <Shell>
      <div className="wrap sec" style={{ maxWidth: 640 }}>
        <p className="script">Pedido #{o.number}</p>
        <h1>{TXT[o.status]}</h1>
        {o.status === "pendiente_pago" && (
          <p className="muted">{pago === "error" ? "No pudimos abrir Mercado Pago. Tu pedido quedó guardado: escríbenos y coordinamos el pago." : "Si ya pagaste, esto se actualiza en unos segundos: recarga la página."}</p>
        )}
        <section className="card">
          <ul className="sum">{o.order_items?.map((i) => <li key={i.id}><span>{i.qty} × {i.description}</span><b>{clp(i.unit_price * i.qty)}</b></li>)}</ul>
          <p>Total: <b>{clp(o.total)}</b></p>
          {o.pickup_date && <p>Retiro: <b>{fechaLarga(o.pickup_date)}, {o.pickup_slot} hrs</b> en {s.address}</p>}
          <a className="btn wa" href={ayuda}>Consultar por WhatsApp</a>
        </section>
      </div>
    </Shell>
  );
}
