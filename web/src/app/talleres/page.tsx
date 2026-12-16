import type { Metadata } from "next";
import pages from "@/generated/pages.json";
import { Chrome } from "@/components/Chrome";

export const metadata: Metadata = { title: "Talleres y cursos", description: "Talleres de tartas, galletas y torta decorada en Sabor Rural, Licantén." };
const t = (pages as unknown as Record<string, { html: string; css: string; js: string }>).p_talleres;

export default function Talleres() {
  return (
    <Chrome extraCss={t.css} extraJs={t.js ? [t.js] : []}>
      <div dangerouslySetInnerHTML={{ __html: t.html }} />
    </Chrome>
  );
}
