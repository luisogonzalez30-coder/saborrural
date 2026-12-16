import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { getSettings } from "@/lib/catalog";

export const revalidate = 60;
export const metadata: Metadata = { title: "Enlaces" };

export default async function Bio() {
  const s = await getSettings();
  const links: [string, string][] = [["/tortas", "Encargar una torta"], ["/kuchen", "Kuchen y tartas enteras"], ["/carta", "Ver la carta"], ["/gift-cards", "Gift cards"], [s.maps_url, "Cómo llegar"]];
  return (
    <main className="wrap" style={{ maxWidth: 480, padding: "40px 16px", textAlign: "center" }}>
      <Image src="/img/logo.png" alt="Sabor Rural" width={160} height={54} style={{ margin: "0 auto 12px", height: "auto" }} priority />
      <h1 style={{ fontSize: "1.4rem", margin: "0 0 4px" }}>Sabor Rural</h1>
      <p className="muted">{s.address}</p>
      <div className="grid" style={{ marginTop: 24 }}>{links.map(([h, t]) => <Link key={h} className="btn" href={h}>{t}</Link>)}</div>
    </main>
  );
}
