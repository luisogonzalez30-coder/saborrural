"use client";
import { useState } from "react";
import Link from "next/link";
import type { MenuItem } from "@/lib/types";
import { clp } from "@/lib/format";

/** La carta completa en la portada, con pestañas por categoría. */
export function CartaHome({ items }: { items: MenuItem[] }) {
  const cats = [...new Set(items.map((i) => i.category))];
  const [cat, setCat] = useState(cats[0]);
  const list = items.filter((i) => i.category === cat);
  return (
    <div className="card">
      <div className="chips" role="tablist" aria-label="Categorías de la carta" style={{ marginBottom: 12 }}>
        {cats.map((c) => <button key={c} type="button" role="tab" className="chip" aria-selected={c === cat} aria-pressed={c === cat} onClick={() => setCat(c)}>{c}</button>)}
      </div>
      <ul className="menu" role="tabpanel">
        {list.map((i) => (
          <li key={i.id}><div><b>{i.name}</b>{i.description && <div className="muted small">{i.description}</div>}</div><span className="p">{i.price != null ? clp(i.price) : "Consultar"}</span></li>
        ))}
      </ul>
      <p style={{ margin: "16px 0 0" }}><Link className="btn ghost" href="/carta">Ver la carta completa</Link></p>
    </div>
  );
}
