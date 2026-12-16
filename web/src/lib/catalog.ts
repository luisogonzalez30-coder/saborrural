import { publicClient } from "./supabase/public";
import type { CakeFlavor, CakePrice, MenuItem } from "./types";

export interface SiteSettings {
  whatsapp: string; address: string; maps_url: string; instagram: string; hours_text: string;
  cake_min_days: number; entera_min_days: number; cake_max_people: number;
  slots_weekday: string[]; slots_weekend: string[];
}

const DEFAULTS: SiteSettings = {
  whatsapp: "56992101764",
  address: "Ruta J-60 km 95, Licantén",
  maps_url: "https://www.google.com/maps/dir/?api=1&destination=Ruta+J-60+km+95%2C+Licant%C3%A9n%2C+Chile",
  instagram: "sabor_rural",
  hours_text: "Lunes a viernes 9:00 – 21:00 · Sábado y domingo 14:00 – 21:00",
  cake_min_days: 4, entera_min_days: 2, cake_max_people: 40,
  slots_weekday: ["9:00 a 12:00", "12:00 a 15:00", "15:00 a 18:00", "18:00 a 21:00"],
  slots_weekend: ["14:00 a 17:00", "17:00 a 21:00"],
};

export async function getSettings(): Promise<SiteSettings> {
  const { data, error } = await publicClient().from("settings").select("key,value");
  if (error) throw new Error("settings: " + error.message);
  const out: Record<string, unknown> = { ...DEFAULTS };
  for (const r of data ?? []) out[r.key] = r.value;
  return out as unknown as SiteSettings;
}

export async function getCakeCatalog(): Promise<{ flavors: CakeFlavor[]; prices: CakePrice[] }> {
  const db = publicClient();
  const [f, p] = await Promise.all([
    db.from("cake_flavors").select("*").eq("available", true).order("sort"),
    db.from("cake_prices").select("*"),
  ]);
  if (f.error) throw new Error("cake_flavors: " + f.error.message);
  if (p.error) throw new Error("cake_prices: " + p.error.message);
  return { flavors: f.data as CakeFlavor[], prices: p.data as CakePrice[] };
}

export async function getMenuItems(kind: MenuItem["kind"]): Promise<MenuItem[]> {
  const { data, error } = await publicClient()
    .from("menu_items").select("*").eq("kind", kind).eq("available", true).order("sort");
  if (error) throw new Error("menu_items: " + error.message);
  return data as MenuItem[];
}
