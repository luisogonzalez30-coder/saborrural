import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { clp, fechaLarga } from "@/lib/format";
import type { Order, OrderStatus } from "@/lib/types";

export const dynamic = "force-dynamic";
const STATES: OrderStatus[] = ["pendiente_pago", "pagado", "en_preparacion", "listo", "entregado", "cancelado"];

async function setStatus(fd: FormData) {
  "use server";
  const sb = await requireAdmin();
  const status = String(fd.get("status")) as OrderStatus;
  if (!STATES.includes(status)) return;
  await sb.from("orders").update({ status }).eq("id", String(fd.get("id")));
  revalidatePath("/admin");
}

export default async function Pedidos({ searchParams }: { searchParams: Promise<{ estado?: string }> }) {
  const sb = await requireAdmin(); const { estado } = await searchParams;
  let q = sb.from("orders").select("*, order_items(*)").order("created_at", { ascending: false }).limit(100);
  if (estado && STATES.includes(estado as OrderStatus)) q = q.eq("status", estado);
  const { data } = await q; const orders = (data ?? []) as Order[];
  return (
    <>
      <h1>Pedidos</h1>
      <div className="chips" style={{ marginBottom: 16 }}>
        <a className="chip" aria-pressed={!estado} href="/admin">Todos</a>
        {STATES.map((s) => <a key={s} className="chip" aria-pressed={estado === s} href={`/admin?estado=${s}`}>{s.replace("_", " ")}</a>)}
      </div>
      <div className="card" style={{ overflow: "auto" }}>
        <table>
          <thead><tr><th>#</th><th>Cliente</th><th>Pedido</th><th>Retiro</th><th>Total</th><th>Estado</th></tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td>{o.number}</td>
                <td><b>{o.customer_name}</b><br /><a href={`https://wa.me/${o.customer_phone.replace(/\D/g, "")}`}>{o.customer_phone}</a></td>
                <td>{o.order_items?.map((i) => <div key={i.id}>{i.qty} × {i.description}</div>)}{o.notes && <div className="muted small">“{o.notes}”</div>}</td>
                <td>{o.pickup_date ? <>{fechaLarga(o.pickup_date)}<br />{o.pickup_slot}</> : "—"}</td>
                <td>{clp(o.total)}</td>
                <td><form action={setStatus} style={{ display: "flex", gap: 6 }}>
                  <input type="hidden" name="id" value={o.id} />
                  <select name="status" defaultValue={o.status} style={{ minHeight: 40, padding: "6px 8px" }}>{STATES.map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}</select>
                  <button className="btn" style={{ minHeight: 40, padding: "6px 14px" }}>OK</button>
                </form></td>
              </tr>
            ))}
            {!orders.length && <tr><td colSpan={6} className="muted">Sin pedidos.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
