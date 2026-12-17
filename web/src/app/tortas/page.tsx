import type { Metadata } from "next";
import pages from "@/generated/pages.json";
import { Chrome } from "@/components/Chrome";
import { TortaConfigurator } from "@/components/TortaConfigurator";
import { getCakeCatalog, getSettings } from "@/lib/catalog";

export const revalidate = 60;
export const metadata: Metadata = { title: "Tortas por encargo", description: "Elige el sabor y el tamaño, mira el valor al tiro, pide tu cotización por WhatsApp y retira gratis en Licantén." };
const t = (pages as unknown as Record<string, { css: string; pre: string; post: string }>).p_tortas;

export default async function Tortas() {
  const [{ flavors, prices }, s] = await Promise.all([getCakeCatalog(), getSettings()]);
  return (
    <Chrome extraCss={t.css}>
      <div className="sr tl" id="tl" data-wa={s.whatsapp}>
        <div dangerouslySetInnerHTML={{ __html: t.pre }} />
        <div className="tl-w" id="tl-pasos">
          <TortaConfigurator flavors={flavors} prices={prices} s={s} />
          <div dangerouslySetInnerHTML={{ __html: t.post }} />
        </div>
      </div>
    </Chrome>
  );
}
