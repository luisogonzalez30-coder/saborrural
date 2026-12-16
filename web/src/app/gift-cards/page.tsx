import type { Metadata } from "next";
import { Shell } from "@/components/Shell";
import { SimpleOrder } from "@/components/SimpleOrder";
import { getMenuItems, getSettings } from "@/lib/catalog";

export const revalidate = 60;
export const metadata: Metadata = { title: "Gift cards", description: "Regala Sabor Rural. Elige el monto y paga en línea." };

export default async function Page() {
  const [items, s] = await Promise.all([getMenuItems("gift_card"), getSettings()]);
  return (
    <Shell>
      <div className="wrap sec">
        <h1>Gift cards</h1>
        <p className="muted" style={{ maxWidth: 560 }}>Regala Sabor Rural. Elige el monto y paga en línea.</p>
        <SimpleOrder kind="gift_card" items={items} s={s} />
      </div>
    </Shell>
  );
}
