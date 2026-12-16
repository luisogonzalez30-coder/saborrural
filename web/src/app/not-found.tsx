import Link from "next/link";
import { Chrome } from "@/components/Chrome";

export default function NotFound() {
  return (
    <Chrome>
      <div className="sr" style={{ padding: "90px 0 110px", textAlign: "center" }}>
        <div className="wrap">
          <p className="eyebrow">Error 404</p>
          <h1 style={{ font: "800 clamp(2.2rem,8vw,4rem)/1.05 var(--font-display)", margin: "0 0 12px" }}>No encontramos esa página</h1>
          <p style={{ color: "#D9D6CC", marginBottom: 24 }}>Puede que el enlace haya cambiado. Vuelve al inicio o mira la carta.</p>
          <div className="actions" style={{ justifyContent: "center" }}>
            <Link className="btn btn-primary" href="/">Ir al inicio</Link>
            <Link className="btn btn-ghost" href="/carta">Ver la carta</Link>
          </div>
        </div>
      </div>
    </Chrome>
  );
}
