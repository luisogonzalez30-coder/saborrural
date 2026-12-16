import { Header } from "./Header";
import { Footer } from "./Footer";
import { getSettings } from "@/lib/catalog";
import { WhatsAppFab } from "./WhatsAppFab";

/** Marco común de las páginas públicas. */
export async function Shell({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  return (<><Header /><main>{children}</main><Footer s={s} /><WhatsAppFab phone={s.whatsapp} /></>);
}
