import type { Metadata } from "next";
import pages from "@/generated/pages.json";
import { Chrome } from "@/components/Chrome";
import { GiftCards } from "@/components/GiftCards";
import { getMenuItems, getSettings } from "@/lib/catalog";

export const revalidate = 60;
export const metadata: Metadata = { title: "Gift cards", description: "Regala Sabor Rural. Elige el monto y recibe tu cotización por WhatsApp." };
const g = (pages as unknown as Record<string, { css: string; pre: string; post: string }>).p_gift;

export default async function Page() {
  const items = await getMenuItems("gift_card");
  return (
    <Chrome extraCss={g.css}>
      <div className="sr gp">
        <section>
          <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: g.pre }} />
          <div className="gp-wrap">
            <GiftCards items={items} whatsapp={(await getSettings()).whatsapp} />
            <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: g.post }} />
          </div>
        </section>
      </div>
    </Chrome>
  );
}
