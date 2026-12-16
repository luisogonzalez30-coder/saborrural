import type { Metadata } from "next";
import home from "@/generated/home.json";
import { Chrome } from "@/components/Chrome";
import { KuchenOrder } from "@/components/KuchenOrder";
import { getMenuItems, getSettings } from "@/lib/catalog";

export const revalidate = 60;
export const metadata: Metadata = { title: "Kuchen y tartas enteras", description: "Kuchen, pies y tartas para compartir. Pide con anticipación y retira gratis." };
const k = (home as { key: string; html: string; css: string }[]).find((s) => s.key === "kuchen")!;
// El aviso "Disponible en 24 horas" y la foto salen del mismo bloque que la home.
const alertHtml = k.html.slice(k.html.indexOf('<div class="kc-alert"'), k.html.indexOf('<div class="kc-panel">'));
const photoHtml = k.html.slice(k.html.indexOf('<figure class="kc-photo">'), k.html.indexOf("</figure>") + 9);
const headHtml = k.html.slice(k.html.indexOf('<span class="kc-eyebrow">'), k.html.indexOf('<a class="kc-go"')).replace('<h2 id="kc-h-kuchen">', '<h1 id="kc-h-kuchen">').replace('</em></h2>', '</em></h1>');

export default async function Page() {
  const [items, s] = await Promise.all([getMenuItems("tarta_entera"), getSettings()]);
  return (
    <Chrome extraCss={k.css}>
      <div className="sr kc">
        <section className="kc-sec" id="kuchen">
          <div className="wrap">
            <div dangerouslySetInnerHTML={{ __html: alertHtml }} />
            <div className="kc-panel">
              <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: photoHtml }} />
              <div>
                <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: headHtml }} />
                <KuchenOrder items={items} s={s} />
              </div>
            </div>
          </div>
        </section>
      </div>
    </Chrome>
  );
}
