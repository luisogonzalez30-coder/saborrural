import Link from "next/link";
import Image from "next/image";

const LINKS = [
  ["/tortas", "Tortas"], ["/kuchen", "Kuchen"], ["/carta", "Carta"], ["/gift-cards", "Gift cards"], ["/#llegar", "Cómo llegar"],
] as const;

export function Header() {
  return (
    <header className="hd">
      <div className="wrap">
        <Link href="/" aria-label="Sabor Rural, inicio"><Image src="/img/logo.png" alt="Sabor Rural" width={120} height={40} style={{ height: 40, width: "auto" }} priority /></Link>
        <nav aria-label="Principal">{LINKS.map(([h, t]) => <Link key={h} href={h}>{t}</Link>)}</nav>
      </div>
    </header>
  );
}
