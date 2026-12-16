"use client";
import { useMemo, useState } from "react";
import type { CakeFlavor, CakePrice } from "@/lib/types";
import type { SiteSettings } from "@/lib/catalog";
import { clp, norm, waLink, fechaLarga } from "@/lib/format";
import { CustomerFields, emptyCustomer, useCheckout } from "./Checkout";

const FILTERS: [string, string][] = [["all", "Todas"], ["manjar", "Con manjar"], ["chocolate", "Chocolate"], ["fruta", "Frutas"], ["panqueque", "Panqueque"]];

export function TortaConfigurator({ flavors, prices, s }: { flavors: CakeFlavor[]; prices: CakePrice[]; s: SiteSettings }) {
  const sizes = useMemo(() => [...new Set(prices.map((p) => p.people))].sort((a, b) => a - b), [prices]);
  const priceOf = useMemo(() => new Map(prices.map((p) => [`${p.tier}:${p.people}`, p.price])), [prices]);
  const [people, setPeople] = useState<number>(sizes.includes(20) ? 20 : sizes[0]);
  const [flavor, setFlavor] = useState<CakeFlavor | null>(null);
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  const [c, setC] = useState(emptyCustomer);
  const { busy, error, submit } = useCheckout();

  const shown = flavors.filter((f) => (filter === "all" || f.tags.includes(filter)) && (!q || norm(f.name).includes(norm(q))));
  const price = flavor ? priceOf.get(`${flavor.tier}:${people}`) ?? null : null;
  const ready = !!flavor && price != null && !!c.date && !!c.slot && c.name.trim().length >= 2 && c.phone.trim().length >= 8;

  const consulta = waLink(s.whatsapp, "Hola Sabor Rural, quiero una torta con diseño o para más de " + s.cake_max_people + " personas.");

  return (
    <form className="cols" onSubmit={(e) => { e.preventDefault(); if (!ready || !flavor) return;
      submit({ kind: "torta", cake: { flavor: flavor.slug, people }, pickup: { date: c.date, slot: c.slot },
        customer: { name: c.name, phone: c.phone, email: c.email }, notes: c.notes, website: c.website }); }}>
      <div>
        <section className="card" style={{ marginBottom: 16 }}>
          <h2><span className="script">1 · </span>¿Para cuántas personas?</h2>
          <div className="chips" role="group" aria-label="Cantidad de personas">
            {sizes.map((n) => <button type="button" key={n} className="chip" aria-pressed={people === n} onClick={() => setPeople(n)}>{n} personas</button>)}
          </div>
          <p className="muted small" style={{ marginTop: 12 }}>Más de {s.cake_max_people} personas o diseño especial: <a href={consulta}>cotiza por WhatsApp</a>.</p>
        </section>

        <section className="card" style={{ marginBottom: 16 }}>
          <h2><span className="script">2 · </span>Elige el sabor</h2>
          <div className="chips" style={{ marginBottom: 12 }}>
            {FILTERS.map(([k, t]) => <button type="button" key={k} className="chip" aria-pressed={filter === k} onClick={() => setFilter(k)}>{t}</button>)}
          </div>
          <div className="fld"><input type="search" placeholder="Buscar sabor…" aria-label="Buscar sabor" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <div className="flv" role="group" aria-label="Sabores">
            {shown.map((f) => (
              <button type="button" key={f.id} aria-pressed={flavor?.id === f.id} onClick={() => setFlavor(f)}>
                <b>{f.name}</b>
                <span className="pr">{clp(priceOf.get(`${f.tier}:${people}`) ?? 0)}</span>
                <span className="muted small"> · para {people} personas</span>
                {f.description && <span className="muted small" style={{ display: "block", marginTop: 6 }}>{f.description}</span>}
              </button>
            ))}
            {!shown.length && <p className="muted">No hay sabores con ese filtro.</p>}
          </div>
        </section>

        <section className="card">
          <h2><span className="script">3 · </span>Fecha, horario y tus datos</h2>
          <CustomerFields value={c} onChange={setC} withPickup minDays={s.cake_min_days} weekday={s.slots_weekday} weekend={s.slots_weekend}
            notesLabel="Mensaje para la torta o comentarios (opcional)" />
        </section>
      </div>

      <aside className="card sticky" aria-live="polite">
        <h2>Tu pedido</h2>
        <ul className="sum">
          <li><span>Torta</span><b>{flavor ? flavor.name : "Elige un sabor"}</b></li>
          <li><span>Para</span><b>{people} personas</b></li>
          <li><span>Retiro</span><b>{c.date && c.slot ? `${fechaLarga(c.date)}, ${c.slot} hrs` : "Elige fecha y horario"}</b></li>
        </ul>
        <p className="muted small">Total</p>
        <p className="total">{price != null ? clp(price) : "—"}</p>
        {error && <p className="err" role="alert">{error}</p>}
        <button className="btn" type="submit" disabled={!ready || busy} style={{ width: "100%" }}>{busy ? "Procesando…" : "Pagar y agendar"}</button>
        <p className="muted small" style={{ marginTop: 12 }}>Pagas con Mercado Pago y retiras gratis en {s.address}. Mínimo {s.cake_min_days - 1} días completos de anticipación.</p>
      </aside>
    </form>
  );
}
