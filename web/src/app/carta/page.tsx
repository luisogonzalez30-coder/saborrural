import type { Metadata } from "next";
import { Shell } from "@/components/Shell";
import { getMenuItems } from "@/lib/catalog";
import { clp } from "@/lib/format";

export const revalidate = 60;
export const metadata: Metadata = { title: "Carta", description: "Cafetería, pastelería, sándwiches y tablas de Sabor Rural, con precios." };

export default async function Carta() {
  const items = await getMenuItems("carta");
  const cats = [...new Set(items.map((i) => i.category))];
  return (
    <Shell>
      <div className="wrap sec">
        <p className="script">Carta</p><h1>Qué hay hoy</h1>
        <p className="muted">Precios en pesos chilenos. Para encargar tortas y tartas enteras, usa las secciones de Tortas y Kuchen.</p>
        {cats.map((c) => (
          <section key={c} className="card" style={{ marginTop: 16 }}>
            <h2>{c}</h2>
            <ul className="menu">
              {items.filter((i) => i.category === c).map((i) => (
                <li key={i.id}><div><b>{i.name}</b>{i.description && <div className="muted small">{i.description}</div>}</div><span className="p">{i.price != null ? clp(i.price) : "Consultar"}</span></li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </Shell>
  );
}
