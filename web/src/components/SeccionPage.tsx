import data from "@/generated/home.json";
import { Chrome } from "./Chrome";

interface Sec { key: string; html: string; css: string; js: string }
const secs = data as Sec[];
const get = (k: string) => secs.find((s) => s.key === k);

export const PAGINAS = [
  { href: "/tortas", t: "Tortas" }, { href: "/kuchen", t: "Kuchen" }, { href: "/novios", t: "Novios" }, { href: "/cookies", t: "Cookies" },
  { href: "/carta", t: "La carta" }, { href: "/galeria", t: "Nuestro trabajo" }, { href: "/talleres", t: "Talleres" }, { href: "/cafe", t: "Nuestro café" },
  { href: "/gift-cards", t: "Gift cards" }, { href: "/visitanos", t: "Cómo llegar" }, { href: "/preguntas", t: "Preguntas" },
];

/** Una página por sección de la portada original: reutiliza el HTML ya portado del tema y agrega migas + "sigue explorando". */
export function SeccionPage({ keys, actual, js = [] }: { keys: string[]; actual: string; js?: string[] }) {
  const parts = keys.map(get).filter(Boolean) as Sec[];
  const css = [...new Set(parts.map((s) => s.css).filter(Boolean))].join("\n");
  const scripts = [...parts.map((s) => s.js), ...js.map((k) => get(k)?.js ?? "")].filter(Boolean);
  return (
    <Chrome extraCss={css} extraJs={scripts}>
      <div className="sr-sec">
        <div className="sr crumb"><a href="/">← Inicio</a></div>
        {parts.map((s) => <div key={s.key} data-sec={s.key} dangerouslySetInnerHTML={{ __html: s.html }} />)}
        <nav className="sr sigue" aria-label="Sigue explorando">
          <p>Sigue explorando</p>
          <div>{PAGINAS.filter((p) => p.href !== actual).map((p) => <a key={p.href} href={p.href}>{p.t}</a>)}</div>
        </nav>
      </div>
    </Chrome>
  );
}
