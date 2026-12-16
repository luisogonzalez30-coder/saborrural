import Image from "next/image";
import type { Foto } from "@/lib/fotos";

/** Mosaico tipo revista: columnas con la proporción real de cada foto (nada se recorta). */
export function Mosaico({ fotos }: { fotos: Foto[] }) {
  return (
    <div className="mason">
      {fotos.map((p, i) => (
        <figure key={p.src} className="rv">
          <Image src={p.src} alt={p.alt} width={p.w} height={p.h} sizes="(max-width:800px) 50vw, 25vw" loading={i < 4 ? "eager" : "lazy"} />
        </figure>
      ))}
    </div>
  );
}

/** Tira horizontal con scroll táctil; las fotos conservan su proporción. */
export function Tira({ fotos }: { fotos: Foto[] }) {
  return (
    <div className="strip" tabIndex={0} aria-label="Galería, desliza para ver más">
      {fotos.map((p) => (
        <figure key={p.src}>
          <Image src={p.src} alt={p.alt} width={p.w} height={p.h} sizes="300px" />
        </figure>
      ))}
    </div>
  );
}
