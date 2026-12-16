import type { Metadata } from "next";
import { Shell } from "@/components/Shell";
import { TortaConfigurator } from "@/components/TortaConfigurator";
import { getCakeCatalog, getSettings } from "@/lib/catalog";

export const revalidate = 60;
export const metadata: Metadata = { title: "Tortas por encargo", description: "Elige el sabor y el tamaño, mira el valor al tiro, paga en línea y retira gratis en Licantén." };

export default async function Tortas() {
  const [{ flavors, prices }, s] = await Promise.all([getCakeCatalog(), getSettings()]);
  return (
    <Shell>
      <div className="wrap sec">
        <p className="script">Tortas por encargo</p>
        <h1>Elige tu torta</h1>
        <p className="muted" style={{ maxWidth: 560 }}>Elige cuántas personas, escoge el sabor y mira el valor al tiro. Pagas en línea y la retiras gratis en el local.</p>
        <TortaConfigurator flavors={flavors} prices={prices} s={s} />
      </div>
    </Shell>
  );
}
