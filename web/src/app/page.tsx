import data from "@/generated/home.json";
import { LegacyRunner } from "@/components/LegacyRunner";

export const revalidate = 3600;

interface Sec { key: string; type: string; html: string; css: string; js: string }
const secs = data as Sec[];
/** La portada es un menú corto: cada sección larga vive en su propia página (ver SeccionPage). */
const HOME = ["header", "hero", "explora", "encargo", "visitanos", "footer"];

export default function Home() {
  const parts = HOME.map((k) => secs.find((s) => s.key === k)).filter(Boolean) as Sec[];
  const css = [...new Set(parts.map((s) => s.css).filter(Boolean))].join("\n");
  const scripts = parts.map((s) => s.js).filter(Boolean);
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      {parts.map((s) => <div key={s.key} data-sec={s.key} dangerouslySetInnerHTML={{ __html: s.html }} />)}
      <LegacyRunner scripts={scripts} />
    </>
  );
}
