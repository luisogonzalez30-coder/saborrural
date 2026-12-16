import type { Metadata } from "next";
import { Chrome } from "@/components/Chrome";
import { renderCarta } from "@/lib/legacy";

export const revalidate = 60;
export const metadata: Metadata = { title: "Carta", description: "Cafetería, pastelería, sándwiches y tablas de Sabor Rural, con precios." };

export default async function Carta() {
  const c = await renderCarta();
  return (
    <Chrome extraCss={c.css} extraJs={c.js ? [c.js] : []}>
      <div dangerouslySetInnerHTML={{ __html: c.html }} />
    </Chrome>
  );
}
