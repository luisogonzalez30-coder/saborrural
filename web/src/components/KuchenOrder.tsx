"use client";
import { useState } from "react";
import type { MenuItem } from "@/lib/types";
import type { SiteSettings } from "@/lib/catalog";
import { clp, fechaLarga, waLink } from "@/lib/format";
import { addDays, slotsFor, todayCL } from "@/lib/dates";
import { emptyCustomer, useQuote } from "./Checkout";

/** "Encarga tu kuchen" con las clases del tema Shopify original (kc-*). */
export function KuchenOrder({ items, s }: { items: MenuItem[]; s: SiteSettings }) {
  const [qty, setQty] = useState<Record<string, number>>({});
  const [c, setC] = useState(emptyCustomer);
  const { sent, send } = useQuote(s.whatsapp);
  const kuchenes = items.filter((i) => /^kuchen/i.test(i.name));
  const otros = items.filter((i) => !/^kuchen/i.test(i.name));
  const chosen = items.filter((i) => (qty[i.slug] ?? 0) > 0);
  const falta = chosen.filter((i) => i.price == null);
  const total = chosen.reduce((a, i) => a + (i.price ?? 0) * qty[i.slug], 0);
  const min = addDays(todayCL(), s.entera_min_days);
  const slots = c.date ? slotsFor(c.date, s.slots_weekday, s.slots_weekend) : [];
  const ready = chosen.length > 0 && !falta.length && !!c.date && !!c.slot && c.name.trim().length >= 2 && c.phone.trim().length >= 8;
  const toggle = (slug: string) => setQty((q) => ({ ...q, [slug]: q[slug] ? 0 : 1 }));
  const bump = (slug: string, d: number) => setQty((q) => ({ ...q, [slug]: Math.max(0, Math.min(10, (q[slug] ?? 0) + d)) }));
  const set = (k: keyof typeof c) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setC({ ...c, [k]: e.target.value, ...(k === "date" ? { slot: "" } : {}) });
  const chip = (i: MenuItem) => (
    <button type="button" key={i.id} className="kc-chip" aria-pressed={(qty[i.slug] ?? 0) > 0} onClick={() => toggle(i.slug)}>
      <b>{i.name}</b><small>{i.price != null ? `Entera ${clp(i.price)}` : "Entera: consultar"}</small>
    </button>
  );
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (!ready) return;
      send({ title: "Kuchen y tartas enteras", lines: chosen.map((i) => ({ name: i.name, detail: "pieza entera", qty: qty[i.slug], unit: i.price ?? 0 })),
        customer: { name: c.name, phone: c.phone, email: c.email }, pickup: { date: c.date, slot: c.slot }, notes: c.notes }); }}>
      {!!kuchenes.length && <><p className="kc-gh">1 · Elige tu kuchen</p><div className="kc-flav" role="group" aria-label="Kuchen">{kuchenes.map(chip)}</div></>}
      <p className="kc-gh">{kuchenes.length ? "2 · O elige un pie o una tarta" : "Elige un pie o una tarta"}</p>
      <div className="kc-flav" role="group" aria-label="Pies y tartas">{otros.map(chip)}</div>
      <p className="kc-hint">Toca para agregar. Precios por pieza entera.</p>

      <div className="kc-order" hidden={!chosen.length}>
        <h3>Tu pedido</h3>
        <ul className="kc-lines">
          {chosen.map((i) => (
            <li key={i.id}>
              <span className="nm">{i.name}<small>{i.price != null ? `${clp(i.price)} c/pieza entera` : "sin precio de pieza entera"}</small></span>
              <span className="kc-step">
                <button type="button" aria-label={`Menos ${i.name}`} onClick={() => bump(i.slug, -1)}>−</button>
                <output>{qty[i.slug]}</output>
                <button type="button" aria-label={`Más ${i.name}`} onClick={() => bump(i.slug, 1)}>+</button>
              </span>
              <span className="pr">{i.price != null ? clp(i.price * qty[i.slug]) : "—"}</span>
            </li>
          ))}
        </ul>
        <div className="kc-two" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <label>¿Qué día lo retiras?<input type="date" min={min} value={c.date} onChange={set("date")} required /></label>
          <label>Horario<select value={c.slot} onChange={set("slot")} disabled={!c.date} required>
            <option value="">{c.date ? "Elige un horario" : "Primero la fecha"}</option>{slots.map((x) => <option key={x} value={x}>{x} hrs</option>)}</select></label>
        </div>
        <div className="kc-two" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <label>Tu nombre<input autoComplete="name" value={c.name} onChange={set("name")} required minLength={2} /></label>
          <label>Teléfono<input type="tel" autoComplete="tel" placeholder="+56 9 …" value={c.phone} onChange={set("phone")} required /></label>
        </div>
        <div className="kc-two" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <label>Correo (opcional)<input type="email" autoComplete="email" value={c.email} onChange={set("email")} /></label>
          <label>Comentarios (opcional)<input value={c.notes} maxLength={400} onChange={set("notes")} /></label>
        </div>
        <div className="hp" aria-hidden="true"><label>No completar<input tabIndex={-1} autoComplete="off" value={c.website} onChange={set("website")} /></label></div>
        <div className="kc-total"><span>Total (piezas enteras)</span><strong>{chosen.length ? clp(total) : "—"}</strong></div>
        <p className="kc-note" >{sent ? "Abrimos WhatsApp con tu cotización. Si no se abrió, toca el botón otra vez." : (falta.length ? `${falta.map((i) => i.name).join(", ")} no tiene precio de pieza entera: consúltalo por WhatsApp.` : !c.date ? "Elige una fecha de retiro desde " + fechaLarga(min) + "." : `Te enviamos la cotización por WhatsApp y lo retiras el ${fechaLarga(c.date)} en el local.`)}</p>
      </div>

      <button type="submit" className="kc-go" disabled={!ready}>
        <span>{ready ? `Cotizar ${clp(total)} por WhatsApp` : chosen.length ? "Completa tus datos" : "Elige tu kuchen para cotizar"}</span>
      </button>
      <p className="kc-fine">Cotización formal por WhatsApp y retiro desde el día siguiente en Sabor Rural, {s.address}.</p>
      <p className="kc-links"><a href={waLink(s.whatsapp, "Hola Sabor Rural, quiero consultar por un kuchen o tarta.")}>Prefiero consultar por WhatsApp</a><span aria-hidden="true">·</span><a href={waLink(s.whatsapp, "Hola Sabor Rural, ¿qué variedades de kuchen, pies y tartas tienen para encargar?")}>¿Buscas otra variedad? Consúltala</a><span aria-hidden="true">·</span><a href="/carta">Ver la carta</a></p>
    </form>
  );
}
