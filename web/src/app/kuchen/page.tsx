import type { Metadata } from "next";
import { Shell } from "@/components/Shell";
import { SimpleOrder } from "@/components/SimpleOrder";
import { getMenuItems, getSettings } from "@/lib/catalog";

export const revalidate = 60;
export const metadata: Metadata = { title: "Kuchen y tartas enteras", description: "Kuchen, pies y tartas para compartir. Pide con anticipación y retira gratis." };

export default async function Page() {
  const [items, s] = await Promise.all([getMenuItems("tarta_entera"), getSettings()]);
  return (
    <Shell>
      <div className="wrap sec">
        <h1>Kuchen y tartas enteras</h1>
        <p className="muted" style={{ maxWidth: 560 }}>Kuchen, pies y tartas para compartir. Pide con anticipación y retira gratis.</p>
        <SimpleOrder kind="tarta_entera" items={items} s={s} />
      </div>
    </Shell>
  );
}
