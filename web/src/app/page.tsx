import Image from "next/image";
import Link from "next/link";
import { Shell } from "@/components/Shell";
import { Banner, type Slide } from "@/components/Banner";
import { Marquee } from "@/components/Marquee";
import { CartaHome } from "@/components/CartaHome";
import { Mosaico, Tira } from "@/components/Fotos";
import { TORTAS, CAFE, COOKIES, TARTAS } from "@/lib/fotos";
import { getMenuItems, getSettings } from "@/lib/catalog";

export const revalidate = 60;

const SLIDES: Slide[] = [
  { img: "/img/terraza.jpg", alt: "Terraza de Sabor Rural", kicker: "Cafetería y pastelería · Licantén", title: "Sabor Rural", text: "Café, pastelería y sándwiches en nuestra terraza de la Ruta J-60 km 95.", href: "/carta", cta: "Ver la carta", ar: 1000/563 },
  { img: "/img/g/torta-cafe-lazo.jpg", alt: "Torta de chocolate con lazo de satín frente al letrero de Sabor Rural", kicker: "Tortas por encargo", title: "Tu torta, a tu gusto", text: "28 sabores, de 15 a 40 personas. Eliges, ves el valor al tiro, pagas en línea y retiras gratis.", href: "/tortas", cta: "Encargar una torta", ar: 960/1280 },
  { img: "/img/g/torta-corazon-roja.jpg", alt: "Torta roja en forma de corazón", kicker: "Navidad", title: "Torta para tu mesa", text: "Encárgala con anticipación: mínimo 3 días completos.", href: "/tortas", cta: "Reservar mi torta", ar: 1050/1400 },
  { img: "/img/g/tarta-limon-frambuesa.jpg", alt: "Tarta de limón y frambuesa", kicker: "Kuchen y tartas enteras", title: "Para compartir", text: "Kuchen, pies y tartas enteras listos para retirar.", href: "/kuchen", cta: "Ver tartas", ar: 1050/1400 },
  { img: "/img/g/cafe-latte-art.jpg", alt: "Latte art vertido en la taza", kicker: "Café de especialidad", title: "Un buen café", text: "Espresso, lattes y bebidas calientes todo el día.", href: "/carta", cta: "Ver bebidas", ar: 1 },
  { img: "/img/sr-nav-03.jpg", alt: "Torta de chocolate con cinta", kicker: "Gift cards", title: "Regala Sabor Rural", text: "Desde $10.000. Pagas en línea y te la enviamos.", href: "/gift-cards", cta: "Regalar", ar: 720/960 },
];
const CINTA = ["Tortas por encargo", "Kuchen y tartas enteras", "Café de especialidad", "Retiro gratis en Licantén", "Paga en línea con Mercado Pago", "Ruta J-60 km 95"];

export default async function Home() {
  const [s, carta] = await Promise.all([getSettings(), getMenuItems("carta")]);
  return (
    <Shell>
      <Banner slides={SLIDES} />
      <Marquee items={CINTA} />

      <section className="sec"><div className="wrap">
        <p className="script">Hechas a mano en Licantén</p><h2>Nuestras tortas</h2>
        <p className="muted" style={{ maxWidth: 560, marginBottom: 22 }}>Cada torta se hace por encargo. Elige sabor y tamaño, paga en línea y retira sin costo.</p>
        <Mosaico fotos={TORTAS} />
        <div className="chips" style={{ marginTop: 22 }}><Link className="btn" href="/tortas">Encargar mi torta</Link></div>
      </div></section>

      <section className="sec band"><div className="wrap split">
        <div>
          <p className="script">El café</p><h2>Del grano a la taza</h2>
          <p className="muted">Espresso, lattes y bebidas calientes preparados al momento, para acompañar con brownie, cookies o una porción de torta.</p>
          <div className="chips" style={{ marginTop: 16 }}><a className="btn" href="#carta">Ver bebidas y postres</a></div>
        </div>
        <div className="trio rv">{CAFE.map((p) => <figure key={p.src}><Image src={p.src} alt={p.alt} width={p.w} height={p.h} sizes="(max-width:800px) 33vw, 260px" style={{ width: "100%", height: "auto", display: "block" }} /></figure>)}</div>
      </div></section>

      <section className="sec" id="carta"><div className="wrap">
        <p className="script">La carta</p><h2>Qué hay en Sabor Rural</h2>
        <CartaHome items={carta} />
      </div></section>

      <section className="sec band"><div className="wrap">
        <p className="script">Para el antojo</p><h2>Cookies grandes</h2>
        <Tira fotos={COOKIES} />
      </div></section>

      <section className="sec"><div className="wrap split rev">
        <div>
          <p className="script">Kuchen y tartas</p><h2>Vitrina de la casa</h2>
          <p className="muted">Tartas de frutos rojos, limón y pistacho, y kuchen para compartir. Retiro gratis en Licantén.</p>
          <div className="chips" style={{ marginTop: 16 }}><Link className="btn" href="/kuchen">Ver tartas enteras</Link><Link className="btn ghost" href="/gift-cards">Gift cards</Link></div>
        </div>
        <Tira fotos={TARTAS} />
      </div></section>

      <section className="sec" id="llegar"><div className="wrap card">
        <h2>Cómo llegar</h2>
        <p>{s.address}</p><p className="muted">{s.hours_text}</p>
        <div className="chips"><a className="btn" href={s.maps_url}>Abrir en Google Maps</a><a className="btn ghost" href={`https://instagram.com/${s.instagram}`}>@{s.instagram}</a></div>
      </div></section>
    </Shell>
  );
}
