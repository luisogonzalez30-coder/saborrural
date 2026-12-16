export type OrderKind = "torta" | "tarta_entera" | "gift_card";
export type OrderStatus =
  | "pendiente_pago" | "pagado" | "en_preparacion" | "listo" | "entregado" | "cancelado";

export interface CakeFlavor {
  id: string; slug: string; name: string; description: string;
  tier: number; tags: string[]; available: boolean; sort: number;
}
export interface CakePrice { tier: number; people: number; price: number }
export interface MenuItem {
  id: string; slug: string; kind: "carta" | "tarta_entera" | "gift_card";
  category: string; name: string; description: string;
  price: number | null; available: boolean; sort: number;
}
export interface Order {
  id: string; number: number; kind: OrderKind;
  customer_name: string; customer_phone: string; customer_email: string | null;
  pickup_date: string | null; pickup_slot: string | null; notes: string;
  total: number; status: OrderStatus; mp_preference_id: string | null;
  mp_payment_id: string | null; created_at: string;
  order_items?: { id: string; description: string; unit_price: number; qty: number }[];
}

/** Cuerpo que el navegador envía a POST /api/orders. El servidor ignora cualquier precio. */
export interface OrderRequest {
  kind: OrderKind;
  customer: { name: string; phone: string; email?: string };
  pickup?: { date?: string; slot?: string };
  notes?: string;
  cake?: { flavor: string; people: number };
  items?: { slug: string; qty: number }[];
  website?: string; // honeypot: debe venir vacío
}
