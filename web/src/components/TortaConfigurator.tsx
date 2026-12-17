"use client";
import { useMemo, useState } from "react";
import type { CakeFlavor, CakePrice } from "@/lib/types";
import type { SiteSettings } from "@/lib/catalog";
import { clp, norm, waLink, fechaLarga } from "@/lib/format";
import { addDays, slotsFor, todayCL } from "@/lib/dates";
import { emptyCustomer, useQuote } from "./Checkout";

const FILTERS: [string, string][] = [["all", "Todas"], ["manjar", "Con manjar"], ["chocolate", "Chocolate"], ["fruta", "Frutas"], ["panqueque", "Panqueque"]];

/** Pasos 1-3 y resumen de "Elige tu torta", con las clases del tema Shopify original (tl-*). */
export function TortaConfigurator({ flavors, prices, s }: { flavors: CakeFlavor[]; prices: CakePrice[]; s: SiteSettings }) {
  const sizes = useMemo(() => [...new Set(prices.map((p) => p.people))].sort((a, b) => a - b), [prices]);
  const priceOf = useMemo(() => new Map(prices.map((p) => [`${p.tier}:${p.people}`, p.price])), [prices]);
  const [people, setPeople] = useState<number | "mas">(sizes.includes(20) ? 20 : sizes[0]);
  const [flavor, setFlavor] = useState<CakeFlavor | null>(null);
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  const [occasion, setOccasion] = useState("Cumpleaños");
  const [msg, setMsg] = useState("");
  const [c, setC] = useState(emptyCustomer);
  const { sent, send } = useQuote(s.whatsapp);

  const big = people === "mas";
  const n = big ? 0 : people;
  const shown = flavors.filter((f) => (filter === "all" || f.tags.includes(filter)) && (!q || norm(f.name).includes(norm(q))));
  const price = flavor && !big ? priceOf.get(`${flavor.tier}:${n}`) ?? null : null;
  const min = addDays(todayCL(), s.cake_min_days);
  const slots = c.date ? slotsFor(c.date, s.slots_weekday, s.slots_weekend) : [];
  const ready = !!flavor && price != null && !!c.date && !!c.slot && c.name.trim().length >= 2 && c.phone.trim().length >= 8;
  const set = (k: keyof typeof c) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setC({ ...c, [k]: e.target.value, ...(k === "date" ? { slot: "" } : {}) });
  const esp = waLink(s.whatsapp, "Hola Sabor Rural, mi torta lleva un diseño especial, fondant u otro requisito y quiero consultarlo.");
  const prefer = waLink(s.whatsapp, `Hola Sabor Rural, quiero consultar por una torta${flavor ? " " + flavor.name : ""}${big ? " para más de " + s.cake_max_people + " personas" : " para " + n + " personas"}${c.date ? " para el " + fechaLarga(c.date) : ""}.`);
  const why = !flavor ? "Elige un sabor." : big ? "Para más personas te cotizamos por WhatsApp." : !c.date ? "Elige fecha de retiro." : !c.slot ? "Elige horario de retiro." : c.name.trim().length < 2 ? "Falta tu nombre." : c.phone.trim().length < 8 ? "Falta tu teléfono." : "";

  const notes = [`Ocasión: ${occasion}`, msg && `Mensaje en la torta: ${msg}`, c.notes].filter(Boolean).join(" · ");

  return (
    <form className="tl-main" onSubmit={(e) => { e.preventDefault(); if (!ready || !flavor || big) return;
      send({ title: "Torta por encargo", lines: [{ name: `Torta ${flavor.name}`, detail: `${n} personas`, qty: 1, unit: price! }],
        customer: { name: c.name, phone: c.phone, email: c.email }, pickup: { date: c.date, slot: c.slot }, notes }); }}>
      <div>
        <div className="tl-step">
          <h2><b>1</b>¿Para cuántas personas?</h2>
          <p className="tl-sub">El valor cambia según el tamaño.</p>
          <div className="tl-sizes" role="group" aria-label="Cantidad de personas">
            {sizes.map((x) => <button type="button" key={x} className="tl-sz" aria-pressed={people === x} onClick={() => setPeople(x)}>{x} personas</button>)}
            <button type="button" className="tl-sz" aria-pressed={big} onClick={() => setPeople("mas")}>Más de {s.cake_max_people}</button>
          </div>
          {big && <p className="tl-note">Para más de {s.cake_max_people} personas armamos la torta a tu medida: te atendemos de forma personalizada por <a href={esp} style={{ color: "#F59AAC" }}>WhatsApp</a>.</p>}
        </div>

        <div className="tl-step">
          <h2><b>2</b>Elige tu torta</h2>
          <p className="tl-sub">Cada sabor muestra su valor para el tamaño que elegiste.</p>
          <div className="tl-tools">
            <input className="tl-search" type="search" placeholder="Buscar sabor: chocolate, manjar, frutilla…" autoComplete="off" aria-label="Buscar sabor" value={q} onChange={(e) => setQ(e.target.value)} />
            <div className="tl-fl" role="group" aria-label="Filtrar por tipo">
              {FILTERS.map(([k, t]) => <button type="button" key={k} className="tl-f" aria-pressed={filter === k} onClick={() => setFilter(k)}>{t}</button>)}
            </div>
          </div>
          <div className="tl-grid">
            {shown.map((f) => {
              const on = flavor?.id === f.id;
              return (
                <div key={f.id} className={"tl-card" + (on ? " on" : "")} role="button" tabIndex={0} aria-pressed={on}
                  onClick={() => setFlavor(on ? null : f)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setFlavor(on ? null : f); } }}>
                  <b>{f.name}</b>
                  <span>{big ? "A medida" : clp(priceOf.get(`${f.tier}:${n}`) ?? 0)}</span>
                  <small>{big ? "Cotización personalizada" : `para ${n} personas`}</small>
                  {on && f.description && <div className="tl-det"><i>Lo que trae</i><p>{f.description}</p></div>}
                </div>
              );
            })}
          </div>
          {!shown.length && <p className="tl-empty">No encontramos ese sabor. Prueba con otra palabra o cuéntanos tu idea abajo.</p>}
        </div>

        <div className="tl-step">
          <h2><b>3</b>Cuéntanos cómo la quieres</h2>
          <p className="tl-sub">Fecha, horario de retiro y el mensaje que quieres en tu torta.</p>
          <div className="tl-form">
            <div className="tl-two">
              <div className="tl-fld"><label htmlFor="tlOc">Ocasión</label>
                <select id="tlOc" value={occasion} onChange={(e) => setOccasion(e.target.value)}>{["Cumpleaños", "Aniversario", "Bautizo o comunión", "Matrimonio", "Otra ocasión"].map((o) => <option key={o}>{o}</option>)}</select></div>
              <div className="tl-fld"><label htmlFor="tlFe">Fecha que la necesitas</label><input id="tlFe" type="date" min={min} value={c.date} onChange={set("date")} />
                <span className="tl-help tl-help-pk">Mínimo {s.cake_min_days - 1} días completos de anticipación.</span></div>
            </div>
            <div className="tl-two">
              <div className="tl-fld"><span className="tl-lbl">Entrega</span>
                <div className="tl-opt" aria-checked="true" style={{ cursor: "default" }}><b>Retiro gratis en el local</b><small>{s.address}</small></div></div>
              <div className="tl-fld"><label htmlFor="tlHr">Horario de retiro</label>
                <select id="tlHr" value={c.slot} onChange={set("slot")} disabled={!c.date}>
                  <option value="">{c.date ? "Elige un horario" : "Primero la fecha"}</option>
                  {slots.map((x) => <option key={x} value={x}>{x} hrs</option>)}
                </select>
                <span className="tl-help">Lunes a viernes de 9:00 a 21:00 · Sábado y domingo de 14:00 a 21:00.</span></div>
            </div>
            <div className="tl-write">
              <div className="tl-write-t"><b>¿Quieres que tu torta lleve algo escrito arriba?</b><span>Déjanos aquí tu mensaje: <em>Feliz cumpleaños Sofía</em>, un nombre, una fecha…</span></div>
              <input className="tl-write-in" type="text" maxLength={60} placeholder="Escribe aquí el mensaje de tu torta" autoComplete="off" aria-label="Mensaje escrito en la torta" value={msg} onChange={(e) => setMsg(e.target.value)} />
            </div>
            <div className="tl-two">
              <div className="tl-fld"><label htmlFor="tlNo2">Tu nombre</label><input id="tlNo2" type="text" placeholder="Cómo te llamas" autoComplete="given-name" value={c.name} onChange={set("name")} /></div>
              <div className="tl-fld"><label htmlFor="tlTel">Teléfono</label><input id="tlTel" type="tel" placeholder="+56 9 …" autoComplete="tel" value={c.phone} onChange={set("phone")} /></div>
            </div>
            <div className="tl-two">
              <div className="tl-fld"><label htmlFor="tlMail">Correo (opcional)</label><input id="tlMail" type="email" autoComplete="email" value={c.email} onChange={set("email")} /></div>
              <div className="tl-fld"><label htmlFor="tlId">Comentarios (opcional)</label><textarea id="tlId" placeholder="Ej.: color de la crema, sin nueces" maxLength={400} value={c.notes} onChange={set("notes")} /></div>
            </div>
            <div className="hp" aria-hidden="true"><label>No completar<input tabIndex={-1} autoComplete="off" value={c.website} onChange={set("website")} /></label></div>
            <span className="tl-help">Aquí se encargan tortas sin diseño especial. Si quieres diseño, fondant o figuras, <a href={esp} style={{ color: "#F59AAC", fontWeight: 700 }}>escríbenos por WhatsApp</a>.</span>
          </div>
        </div>
      </div>

      <aside className="tl-sum" aria-label="Resumen de tu pedido" aria-live="polite">
        <h2>Tu pedido</h2>
        <ul className="tl-rows">
          <li><span>Torta</span><b>{flavor ? flavor.name : "Sin elegir"}</b></li>
          <li><span>Para</span><b>{big ? `Más de ${s.cake_max_people} personas` : `${n} personas`}</b></li>
          <li><span>Retiro</span><b>{c.date && c.slot ? `${fechaLarga(c.date)}, ${c.slot} hrs` : "Elige fecha y horario"}</b></li>
        </ul>
        <div className="tl-total"><span>Total</span><strong>{price != null ? clp(price) : "—"}</strong></div>
        <p className="tl-why">{why}</p>
        {sent && <p className="tl-why">Abrimos WhatsApp con tu cotización. Si no se abrió, toca el botón otra vez.</p>}
        <button type="submit" className="tl-go" disabled={!ready}>Solicitar cotización por WhatsApp</button>
        <a className="tl-wa" href={prefer} target="_blank" rel="noopener">Prefiero consultar por WhatsApp</a>
        <p className="tl-esp-2">¿Diseño, fondant o algo especial? <a href={esp} target="_blank" rel="noopener">Escríbenos</a></p>
        <p className="tl-fine">Te enviamos la cotización formal por WhatsApp con el total; coordinamos el pago ahí. Retiro gratis en el local; delivery a coordinar. Tortas sin diseño: mínimo {s.cake_min_days - 1} días completos de anticipación.</p>
      </aside>
    </form>
  );
}
