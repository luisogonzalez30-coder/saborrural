"use client";
import { useState } from "react";
import type { MenuItem } from "@/lib/types";
import { clp } from "@/lib/format";
import { emptyCustomer, useQuote } from "./Checkout";

const PARA: Record<number, string> = { 10000: "Para un café con algo rico", 15000: "Para un antojo completo", 20000: "Para compartir de a dos", 30000: "Para una mesa con amigos" };

/** Gift cards con las clases del tema Shopify original (gp-*). */
export function GiftCards({ items, whatsapp }: { items: MenuItem[]; whatsapp: string }) {
  const [to, setTo] = useState("");
  const [sel, setSel] = useState<MenuItem | null>(null);
  const [c, setC] = useState(emptyCustomer);
  const { sent, send } = useQuote(whatsapp);
  const ready = !!sel && sel.price != null && c.name.trim().length >= 2 && c.phone.trim().length >= 8;
  const set = (k: keyof typeof c) => (e: React.ChangeEvent<HTMLInputElement>) => setC({ ...c, [k]: e.target.value });
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (!ready || !sel) return;
      send({ title: "Gift card", lines: [{ name: "Gift card Sabor Rural", qty: 1, unit: sel.price ?? 0 }],
        customer: { name: c.name, phone: c.phone, email: c.email }, notes: to ? `Para: ${to}` : "" }); }}>
      <label className="gp-to">¿Para quién es? (opcional)
        <input type="text" maxLength={60} placeholder="Ej.: Para Camila, de parte de Sofía" autoComplete="off" value={to} onChange={(e) => setTo(e.target.value)} />
        <small>Lo anotamos en tu gift card.</small>
      </label>
      <div className="gp-cards">
        {items.map((p, i) => (
          <article key={p.id} className={`gp-card gp-c${(i % 4) + 1}`} style={sel?.id === p.id ? { outline: "2px solid #F59AAC" } : undefined}>
            <div className="gp-top"><img src="/img/old/sr-logo-blanco.png" alt="Sabor Rural" width={46} height={46} loading="lazy" /><span className="gp-tag">Gift card</span></div>
            <div><div className="gp-amt">{p.price != null ? clp(p.price) : "Consultar"}</div><p className="gp-for">{PARA[p.price ?? 0] ?? "Para regalar Sabor Rural"}</p></div>
            <div className="gp-foot"><span>Sabor Rural · Licantén</span>
              <button type="button" className="gp-buy" onClick={() => setSel(p)}>{sel?.id === p.id ? "Elegida" : "Comprar"}</button></div>
          </article>
        ))}
      </div>
      {sel && (
        <div className="gp-to" style={{ marginTop: 18 }}>
          Tus datos para la gift card de {sel.price != null ? clp(sel.price) : ""}
          <input type="text" placeholder="Tu nombre" autoComplete="name" value={c.name} onChange={set("name")} required minLength={2} />
          <input type="tel" placeholder="Teléfono +56 9 …" autoComplete="tel" value={c.phone} onChange={set("phone")} required />
          <input type="email" placeholder="Correo (opcional)" autoComplete="email" value={c.email} onChange={set("email")} />
          <div className="hp" aria-hidden="true"><label>No completar<input tabIndex={-1} autoComplete="off" value={c.website} onChange={set("website")} /></label></div>
          {sent && <small>Abrimos WhatsApp con tu cotización. Si no se abrió, toca el botón otra vez.</small>}
          <button type="submit" className="gp-buy" disabled={!ready} style={{ minHeight: 48, borderRadius: 999, padding: "0 22px", background: "linear-gradient(135deg,#F59AAC,#E2587C)", color: "#1A0A0F", font: "800 1rem var(--font-display)" }}>
            {`Cotizar ${sel.price != null ? clp(sel.price) : ""} por WhatsApp`}
          </button>
          <small>Recibes la cotización por WhatsApp; la gift card se entrega una vez confirmado el pago.</small>
        </div>
      )}
    </form>
  );
}
