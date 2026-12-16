import Link from "next/link";
export const metadata = { title: "Admin", robots: { index: false, follow: false } };
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="wrap" style={{ padding: "24px 16px" }}>
      <nav className="chips" style={{ marginBottom: 24 }}><Link className="chip" href="/admin">Pedidos</Link><Link className="chip" href="/admin/carta">Carta y precios</Link><Link className="chip" href="/">Ver sitio</Link></nav>
      {children}
    </div>
  );
}
