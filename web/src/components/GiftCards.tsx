"use client";
import { useState } from "react";
import type { MenuItem } from "@/lib/types";
import { clp } from "@/lib/format";
import { emptyCustomer, useCheckout } from "./Checkout";

const PARA: Record<number, string> = { 10000: "Para un café con algo rico", 15000: "Para un antojo completo", 20000: "Para compartir de a dos", 30000: "Para una mesa con amigos" };

/** Gift cards con las clases del tema Shopify original (gp-*). */
export function GiftCards({ items }: { items: MenuItem[] }) {
  const [to, setTo] = useState("");
  const [sel, setSel] = useState<MenuItem | null>(null);
  const [c, setC] = useState(emptyCustomer);
  const { busy, error, submit } = useCheckout();
  const ready = !!sel && c.name.trim().length >= 2 && c.phone.trim().length >= 8;
  const set = (k: keyof typeof c) => (e: React.ChangeEvent<HTMLInputElement>) => setC({ ...c, [k]: e.target.value });
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (!ready || !sel) return;
      submit({ kind: "gift_card", items: [{ slug: sel.slug, qty: 1 }], customer: { name: c.name, phone: c.phone, email: c.email },
        notes: to ? `Para: ${to}` : "", website: c.website }); }}>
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
          {error && <small role="alert" style={{ color: "#ff9a9a" }}>{error}</small>}
          <button type="submit" className="gp-buy" disabled={!ready || busy} style={{ minHeight: 48, borderRadius: 999, padding: "0 22px", background: "linear-gradient(135deg,#F59AAC,#E2587C)", color: "#1A0A0F", font: "800 1rem var(--font-display)" }}>
            {busy ? "Procesando…" : `Pagar ${sel.price != null ? clp(sel.price) : ""} con Mercado Pago`}
          </button>
          <small>Te enviamos la gift card por WhatsApp una vez confirmado el pago.</small>
        </div>
      )}
    </form>
  );
}
