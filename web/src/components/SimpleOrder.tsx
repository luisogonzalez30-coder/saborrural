"use client";
import { useState } from "react";
import type { MenuItem } from "@/lib/types";
import type { SiteSettings } from "@/lib/catalog";
import { clp } from "@/lib/format";
import { CustomerFields, emptyCustomer, useCheckout } from "./Checkout";

/** Pedido simple por cantidades: tartas enteras (con retiro) y gift cards (sin retiro). */
export function SimpleOrder({ kind, items, s }: { kind: "tarta_entera" | "gift_card"; items: MenuItem[]; s: SiteSettings }) {
  const [qty, setQty] = useState<Record<string, number>>({});
  const [c, setC] = useState(emptyCustomer);
  const { busy, error, submit } = useCheckout();
  const withPickup = kind === "tarta_entera";

  const chosen = items.filter((i) => (qty[i.slug] ?? 0) > 0);
  const total = chosen.reduce((a, i) => a + (i.price ?? 0) * qty[i.slug], 0);
  const ready = chosen.length > 0 && c.name.trim().length >= 2 && c.phone.trim().length >= 8 && (!withPickup || (!!c.date && !!c.slot));
  const bump = (slug: string, d: number) => setQty((q) => ({ ...q, [slug]: Math.max(0, Math.min(10, (q[slug] ?? 0) + d)) }));

  return (
    <form className="cols" onSubmit={(e) => { e.preventDefault(); if (!ready) return;
      submit({ kind, items: chosen.map((i) => ({ slug: i.slug, qty: qty[i.slug] })),
        pickup: withPickup ? { date: c.date, slot: c.slot } : undefined,
        customer: { name: c.name, phone: c.phone, email: c.email }, notes: c.notes, website: c.website }); }}>
      <div>
        <section className="card" style={{ marginBottom: 16 }}>
          {items.map((i) => (
            <div className="li" key={i.id}>
              <div><b>{i.name}</b><div className="muted small">{i.description}</div><span style={{ color: "var(--pink)" }}>{i.price != null ? clp(i.price) : "Consultar"}</span></div>
              <div className="qty">
                <button type="button" aria-label={`Quitar ${i.name}`} onClick={() => bump(i.slug, -1)}>−</button>
                <span aria-live="polite" style={{ minWidth: 20, textAlign: "center" }}>{qty[i.slug] ?? 0}</span>
                <button type="button" aria-label={`Agregar ${i.name}`} onClick={() => bump(i.slug, 1)}>+</button>
              </div>
            </div>
          ))}
        </section>
        <section className="card">
          <h2>Tus datos</h2>
          <CustomerFields value={c} onChange={setC} withPickup={withPickup} minDays={s.entera_min_days} weekday={s.slots_weekday} weekend={s.slots_weekend}
            notesLabel={kind === "gift_card" ? "Para quién es y mensaje (opcional)" : "Comentarios (opcional)"} />
        </section>
      </div>
      <aside className="card sticky" aria-live="polite">
        <h2>Tu pedido</h2>
        <ul className="sum">
          {chosen.map((i) => <li key={i.id}><span>{qty[i.slug]} × {i.name}</span><b>{clp((i.price ?? 0) * qty[i.slug])}</b></li>)}
          {!chosen.length && <li><span className="muted">Aún no eliges nada</span></li>}
        </ul>
        <p className="muted small">Total</p><p className="total">{clp(total)}</p>
        {error && <p className="err" role="alert">{error}</p>}
        <button className="btn" type="submit" disabled={!ready || busy} style={{ width: "100%" }}>{busy ? "Procesando…" : "Pagar"}</button>
        {kind === "gift_card" && <p className="muted small" style={{ marginTop: 12 }}>Te enviamos la gift card por WhatsApp una vez confirmado el pago.</p>}
      </aside>
    </form>
  );
}
