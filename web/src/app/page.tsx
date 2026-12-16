import data from "@/generated/home.json";
import { LegacyRunner } from "@/components/LegacyRunner";

export const revalidate = 3600;

interface Sec { key: string; type: string; html: string; css: string; js: string }
const secs = data as Sec[];

/** Home idéntica a la web de Shopify: las secciones del tema se renderizan con `npm run portar:tema`. */
export default function Home() {
  const css = [...new Set(secs.map((s) => s.css).filter(Boolean))].join("\n");
  const scripts = secs.map((s) => s.js).filter(Boolean);
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      {secs.map((s) => <div key={s.key} data-sec={s.key} dangerouslySetInnerHTML={{ __html: s.html }} />)}
      <LegacyRunner scripts={scripts} />
    </>
  );
}
