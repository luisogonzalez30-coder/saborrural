import type { SiteSettings } from "@/lib/catalog";

export function Footer({ s }: { s: SiteSettings }) {
  return (
    <footer className="ft">
      <div className="wrap grid g3">
        <div><h3>Sabor Rural</h3><p className="muted">Cafetería y pastelería · {s.address}</p></div>
        <div><h3>Horario</h3><p className="muted">{s.hours_text}</p></div>
        <div>
          <h3>Escríbenos</h3>
          <p className="muted">
            <a href={`https://wa.me/${s.whatsapp}`}>WhatsApp</a> · <a href={`https://instagram.com/${s.instagram}`}>@{s.instagram}</a>
          </p>
        </div>
      </div>
    </footer>
  );
}
