"use client";
import { useEffect } from "react";

/** Ejecuta los scripts de las secciones del tema original (carruseles, abanicos) una vez montada la página. */
export function LegacyRunner({ scripts }: { scripts: string[] }) {
  useEffect(() => {
    for (const code of scripts) {
      try { new Function(code)(); } catch (e) { console.warn("[home] script de sección falló:", e); }
    }
    const fans = Array.from(document.querySelectorAll<HTMLElement>(".nfan:not(.tfan)"));
    fans.forEach(armarAbanico);
    const cerrar = (e: Event) => { const d = (e.target as HTMLElement).closest("details.menu"); if (d && (e.target as HTMLElement).closest("a")) d.removeAttribute("open"); };
    document.addEventListener("click", cerrar);
    document.dispatchEvent(new Event("DOMContentLoaded"));
    return () => { document.removeEventListener("click", cerrar); document.documentElement.classList.remove("sr-lite", "tf-on", "sr-ready"); };
  }, [scripts]);
  return null;
}

/** Abanico plano de fotos (cookies): centro = tarjeta activa, arrastrar / flechas / clic para moverse. */
function armarAbanico(f: HTMLElement) {
  const cards = Array.from(f.querySelectorAll<HTMLElement>(".ns"));
  const n = cards.length;
  if (n < 2) return;
  const info = document.createElement("div");
  info.className = "ninfo";
  info.innerHTML = '<div class="ni-n"></div><h3></h3><p></p>';
  f.after(info);
  const prev = document.createElement("button"), next = document.createElement("button");
  prev.type = next.type = "button";
  prev.className = "nnav nprev"; next.className = "nnav nnext";
  prev.setAttribute("aria-label", "Anterior"); next.setAttribute("aria-label", "Siguiente");
  prev.textContent = "\u2039"; next.textContent = "\u203A";
  f.append(prev, next);
  let cur = Math.floor(n / 2), down = false, moved = false, sx = 0;
  const layout = () => {
    cards.forEach((c, i) => {
      const o = i - cur, a = Math.abs(o);
      c.style.setProperty("--o", String(o)); c.style.setProperty("--a", String(Math.min(a, 4)));
      c.style.zIndex = String(30 - a);
      c.classList.toggle("on", i === cur); c.classList.toggle("off", a > 3);
    });
    const c = cards[cur];
    (info.querySelector(".ni-n") as HTMLElement).textContent = c.dataset.n || "";
    (info.querySelector("h3") as HTMLElement).textContent = c.dataset.t || "";
    (info.querySelector("p") as HTMLElement).textContent = c.dataset.p || "";
  };
  const go = (i: number) => { cur = Math.max(0, Math.min(n - 1, i)); layout(); };
  cards.forEach((c, i) => c.addEventListener("click", () => { if (!moved) go(i); }));
  f.addEventListener("pointerdown", (e) => { if ((e.target as HTMLElement).closest(".nnav")) return; down = true; moved = false; sx = e.clientX; });
  f.addEventListener("pointermove", (e) => {
    if (!down) return;
    const dx = e.clientX - sx;
    if (Math.abs(dx) > 42) { moved = true; down = false; go(cur + (dx < 0 ? 1 : -1)); setTimeout(() => { moved = false; }, 60); }
  });
  ["pointerup", "pointercancel", "pointerleave"].forEach((t) => f.addEventListener(t, () => { down = false; }));
  f.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); go(cur + 1); } else if (e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1); }
  });
  prev.addEventListener("click", () => go(cur - 1)); next.addEventListener("click", () => go(cur + 1));
  layout();
}
