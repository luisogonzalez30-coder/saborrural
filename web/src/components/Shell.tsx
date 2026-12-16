import { Header } from "./Header";
import { Footer } from "./Footer";
import { getSettings } from "@/lib/catalog";

/** Marco común de las páginas públicas. */
export async function Shell({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  return (<><Header /><main>{children}</main><Footer s={s} /></>);
}
