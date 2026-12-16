/** Cinta de mensajes en movimiento continuo (solo CSS). Se detiene con prefers-reduced-motion. */
export function Marquee({ items }: { items: string[] }) {
  const row = (
    <ul className="mq-row">{items.map((t) => <li key={t}>{t}</li>)}</ul>
  );
  return (
    <div className="mq" aria-label="Destacados">
      <div className="mq-track" aria-hidden="false">{row}<div aria-hidden="true">{row}</div></div>
    </div>
  );
}
