"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";

export interface Slide { img: string; alt: string; kicker: string; title: string; text: string; href: string; cta: string; ar: number }

/** Banner que rota solo cada 6 s. Se detiene al pasar el mouse/foco y si el usuario pidió menos movimiento. */
export function Banner({ slides }: { slides: Slide[] }) {
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);
  const reduce = useRef(false);
  useEffect(() => { reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches; }, []);
  useEffect(() => {
    if (hold) return;
    const t = setInterval(() => { if (!reduce.current) setI((n) => (n + 1) % slides.length); }, 6000);
    return () => clearInterval(t);
  }, [hold, slides.length]);
  const go = (n: number) => setI((n + slides.length) % slides.length);

  return (
    <section className="bn" aria-roledescription="carrusel" aria-label="Novedades"
      onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)}>
      {slides.map((s, k) => (
        <article key={s.title} className={`bn-s${k === i ? " on" : ""}`} aria-hidden={k !== i} aria-label={`${k + 1} de ${slides.length}`}>
          <Image className="bn-bg" src={s.img} alt="" fill sizes="100vw" priority={k === 0} />
          <div className="wrap bn-in">
            <div className="bn-txt">
              <p className="script">{s.kicker}</p>
              <h1>{s.title}</h1>
              <p>{s.text}</p>
              <Link className="btn" href={s.href} tabIndex={k === i ? 0 : -1}>{s.cta}</Link>
            </div>
            <div className="bn-ph" style={{ "--ar": s.ar } as React.CSSProperties}><Image src={s.img} alt={s.alt} fill sizes="(max-width:800px) 90vw, 480px" priority={k === 0} /></div>
          </div>
        </article>
      ))}
      <div className="bn-ctl wrap">
        <button type="button" aria-label="Anterior" onClick={() => go(i - 1)}>‹</button>
        <div role="tablist" aria-label="Elegir diapositiva">
          {slides.map((s, k) => <button key={s.title} role="tab" aria-selected={k === i} aria-label={`Ir a ${s.title}`} className={k === i ? "on" : ""} onClick={() => setI(k)} />)}
        </div>
        <button type="button" aria-label="Siguiente" onClick={() => go(i + 1)}>›</button>
      </div>
    </section>
  );
}
