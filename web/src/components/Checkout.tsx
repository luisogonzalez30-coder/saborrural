"use client";
import { useState } from "react";
import { addDays, slotsFor, todayCL } from "@/lib/dates";
import type { OrderRequest } from "@/lib/types";
import { quoteLink, type Quote } from "@/lib/cotizacion";

export interface CustomerState { name: string; phone: string; email: string; notes: string; date: string; slot: string; website: string }
export const emptyCustomer: CustomerState = { name: "", phone: "", email: "", notes: "", date: "", slot: "", website: "" };

/** Envía el pedido al servidor y redirige a Mercado Pago (o a la página de estado). */
export function useCheckout() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(body: OrderRequest) {
    setBusy(true); setError("");
    try {
      const res = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error ?? "No pudimos crear el pedido.");
      window.location.href = j.url;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error de red. Intenta de nuevo.");
      setBusy(false);
    }
  }
  return { busy, error, submit };
}

interface Props {
  value: CustomerState; onChange: (v: CustomerState) => void;
  withPickup: boolean; minDays: number; weekday: string[]; weekend: string[]; notesLabel?: string;
}

export function CustomerFields({ value: v, onChange, withPickup, minDays, weekday, weekend, notesLabel = "Mensaje o comentarios (opcional)" }: Props) {
  const set = (k: keyof CustomerState) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    onChange({ ...v, [k]: e.target.value, ...(k === "date" ? { slot: "" } : {}) });
  const min = addDays(todayCL(), minDays);
  const slots = v.date ? slotsFor(v.date, weekday, weekend) : [];
  return (
    <>
      {withPickup && (
        <div className="row2">
          <div className="fld">
            <label htmlFor="f-date">Fecha de retiro</label>
            <input id="f-date" type="date" min={min} value={v.date} onChange={set("date")} required />
            <span className="muted small">Primera fecha disponible: {min.split("-").reverse().join("/")}</span>
          </div>
          <div className="fld">
            <label htmlFor="f-slot">Horario</label>
            <select id="f-slot" value={v.slot} onChange={set("slot")} disabled={!v.date} required>
              <option value="">{v.date ? "Elige un horario" : "Primero la fecha"}</option>
              {slots.map((s) => <option key={s} value={s}>{s} hrs</option>)}
            </select>
          </div>
        </div>
      )}
      <div className="row2">
        <div className="fld"><label htmlFor="f-name">Tu nombre</label><input id="f-name" autoComplete="name" value={v.name} onChange={set("name")} required minLength={2} /></div>
        <div className="fld"><label htmlFor="f-phone">Teléfono</label><input id="f-phone" type="tel" autoComplete="tel" placeholder="+56 9 …" value={v.phone} onChange={set("phone")} required /></div>
      </div>
      <div className="fld"><label htmlFor="f-mail">Correo (para el comprobante, opcional)</label><input id="f-mail" type="email" autoComplete="email" value={v.email} onChange={set("email")} /></div>
      <div className="fld"><label htmlFor="f-notes">{notesLabel}</label><textarea id="f-notes" value={v.notes} onChange={set("notes")} maxLength={600} /></div>
      <div className="hp" aria-hidden="true"><label>No completar<input tabIndex={-1} autoComplete="off" value={v.website} onChange={set("website")} /></label></div>
    </>
  );
}


/** Abre WhatsApp con la cotización formal (total incluido). No crea pedido ni cobra en línea. */
export function useQuote(whatsapp: string) {
  const [sent, setSent] = useState(false);
  function send(q: Quote) {
    const url = quoteLink(whatsapp, q);
    const w = window.open(url, "_blank", "noopener");
    if (!w) window.location.href = url;
    setSent(true);
  }
  return { sent, send };
}
