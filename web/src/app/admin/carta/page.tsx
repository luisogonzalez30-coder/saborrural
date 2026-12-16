import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";

export const dynamic = "force-dynamic";

async function saveItem(fd: FormData) {
  "use server";
  const sb = await requireAdmin();
  const table = fd.get("table") === "cake_flavors" ? "cake_flavors" : "menu_items";
  const patch: Record<string, unknown> = { available: fd.get("available") === "on" };
  if (table === "menu_items") {
    const raw = String(fd.get("price") ?? "").trim();
    const price = raw === "" ? null : Number(raw);
    if (price !== null && (!Number.isInteger(price) || price <= 0)) return;
    patch.price = price;
  }
  await sb.from(table).update(patch).eq("id", String(fd.get("id")));
  ["/admin/carta", "/carta", "/tortas", "/kuchen", "/gift-cards"].forEach((p) => revalidatePath(p));
}

async function savePrice(fd: FormData) {
  "use server";
  const sb = await requireAdmin();
  const price = Number(fd.get("price"));
  if (!Number.isInteger(price) || price <= 0) return;
  await sb.from("cake_prices").update({ price }).eq("tier", Number(fd.get("tier"))).eq("people", Number(fd.get("people")));
  ["/admin/carta", "/tortas"].forEach((p) => revalidatePath(p));
}

export default async function CartaAdmin() {
  const sb = await requireAdmin();
  const [fl, mi, pr] = await Promise.all([
    sb.from("cake_flavors").select("*").order("sort"), sb.from("menu_items").select("*").order("kind").order("sort"),
    sb.from("cake_prices").select("*").order("tier").order("people"),
  ]);
  return (
    <>
      <h1>Carta y precios</h1>
      <p className="muted">Los cambios se ven en el sitio en menos de un minuto. Desmarca “disponible” para ocultar algo sin borrarlo.</p>

      <h2 style={{ marginTop: 24 }}>Precios de tortas (por grupo y tamaño)</h2>
      <div className="card grid g3">
        {(pr.data ?? []).map((p) => (
          <form key={`${p.tier}-${p.people}`} action={savePrice} style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <input type="hidden" name="tier" value={p.tier} /><input type="hidden" name="people" value={p.people} />
            <span className="small" style={{ minWidth: 92 }}>Grupo {p.tier} · {p.people}p</span>
            <input name="price" type="number" step="500" min="500" defaultValue={p.price} style={{ minHeight: 40 }} /><button className="btn" style={{ minHeight: 40, padding: "6px 14px" }}>OK</button>
          </form>
        ))}
      </div>

      <h2 style={{ marginTop: 24 }}>Sabores de torta</h2>
      <div className="card">
        {(fl.data ?? []).map((f) => (
          <form key={f.id} action={saveItem} className="li">
            <input type="hidden" name="id" value={f.id} /><input type="hidden" name="table" value="cake_flavors" />
            <span>{f.name} <span className="muted small">· grupo {f.tier}</span></span>
            <span style={{ display: "flex", gap: 10, alignItems: "center" }}><label style={{ margin: 0 }}><input type="checkbox" name="available" defaultChecked={f.available} style={{ width: 20, minHeight: 20 }} /> disponible</label><button className="btn" style={{ minHeight: 40, padding: "6px 14px" }}>Guardar</button></span>
          </form>
        ))}
      </div>

      <h2 style={{ marginTop: 24 }}>Carta, tartas enteras y gift cards</h2>
      <div className="card">
        {(mi.data ?? []).map((m) => (
          <form key={m.id} action={saveItem} className="li">
            <input type="hidden" name="id" value={m.id} /><input type="hidden" name="table" value="menu_items" />
            <span>{m.name} <span className="muted small">· {m.category}</span></span>
            <span style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <input name="price" type="number" min="100" step="100" defaultValue={m.price ?? ""} placeholder="por confirmar" style={{ width: 130, minHeight: 40 }} />
              <label style={{ margin: 0 }}><input type="checkbox" name="available" defaultChecked={m.available} style={{ width: 20, minHeight: 20 }} /> disp.</label>
              <button className="btn" style={{ minHeight: 40, padding: "6px 14px" }}>Guardar</button>
            </span>
          </form>
        ))}
      </div>
    </>
  );
}
