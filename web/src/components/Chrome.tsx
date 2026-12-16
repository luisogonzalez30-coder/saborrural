import data from "@/generated/home.json";
import { LegacyRunner } from "./LegacyRunner";

interface Sec { key: string; html: string; css: string; js: string }
const secs = data as Sec[];
const header = secs.find((s) => s.key === "header")!;
const footer = secs.find((s) => s.key === "footer")!;

/** Marco común de todas las páginas: el header y el footer del tema Shopify original. */
export function Chrome({ children, extraCss = "", extraJs = [] }: { children: React.ReactNode; extraCss?: string; extraJs?: string[] }) {
  const css = [header.css, footer.css, extraCss].filter(Boolean).join("\n");
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div data-sec="header" dangerouslySetInnerHTML={{ __html: header.html }} />
      <main className="sr-page">{children}</main>
      <div data-sec="footer" dangerouslySetInnerHTML={{ __html: footer.html }} />
      <LegacyRunner scripts={[header.js, ...extraJs].filter(Boolean)} />
    </>
  );
}
