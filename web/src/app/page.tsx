import Image from "next/image";
import Link from "next/link";
import { Shell } from "@/components/Shell";
import { getSettings } from "@/lib/catalog";

export const revalidate = 60;

export default async function Home() {
  const s = await getSettings();
  return (
    <Shell>
      <section className="hero">
        <Image className="bg" src="/img/terraza.jpg" alt="" fill priority sizes="100vw" style={{ objectFit: "cover" }} />
        <div className="wrap">
          <p className="script">Cafetería y pastelería · Licantén</p>
          <h1>Sabor Rural</h1>
          <p style={{ maxWidth: 520 }}>Tortas por encargo, kuchen, pastelería y café de verdad. Pides en línea y retiras gratis en {s.address}.</p>
          <div className="chips"><Link className="btn" href="/tortas">Encargar una torta</Link><Link className="btn ghost" href="/carta">Ver la carta</Link></div>
        </div>
      </section>

      <section className="sec"><div className="wrap grid g3">
        <Link className="card" href="/tortas"><Image src="/img/torta-corazon.jpg" alt="Torta de corazón" width={400} height={400} style={{ borderRadius: 12, marginBottom: 12, objectFit: "cover", aspectRatio: "1" }} /><h3>Tortas por encargo</h3><p className="muted">28 sabores, de 15 a 40 personas. Eliges, pagas en línea y retiras.</p></Link>
        <Link className="card" href="/kuchen"><Image src="/img/sr-nav-02.jpg" alt="Kuchen" width={400} height={400} style={{ borderRadius: 12, marginBottom: 12, objectFit: "cover", aspectRatio: "1" }} /><h3>Kuchen y tartas enteras</h3><p className="muted">Kuchen, pies y tartas para compartir.</p></Link>
        <Link className="card" href="/gift-cards"><Image src="/img/torta-mariposas.jpg" alt="Torta de mariposas" width={400} height={400} style={{ borderRadius: 12, marginBottom: 12, objectFit: "cover", aspectRatio: "1" }} /><h3>Gift cards</h3><p className="muted">Regala un momento en Sabor Rural.</p></Link>
      </div></section>

      <section className="sec" id="llegar"><div className="wrap card">
        <h2>Cómo llegar</h2>
        <p>{s.address}</p><p className="muted">{s.hours_text}</p>
        <div className="chips"><a className="btn" href={s.maps_url}>Abrir en Google Maps</a><a className="btn ghost" href={`https://instagram.com/${s.instagram}`}>@{s.instagram}</a></div>
      </div></section>
    </Shell>
  );
}
