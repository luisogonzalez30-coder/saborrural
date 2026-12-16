-- Sabor Rural — esquema Supabase. Ejecutar en SQL Editor (una vez), luego seed.sql.
create extension if not exists pgcrypto;

-- ───────── Administradores ─────────
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

-- ───────── Catálogo ─────────
-- Precio de torta por grupo de precio (tier) y cantidad de personas.
create table if not exists public.cake_prices (
  tier   smallint not null check (tier between 1 and 9),
  people smallint not null check (people > 0),
  price  integer  not null check (price > 0),   -- CLP, sin decimales
  primary key (tier, people)
);

create table if not exists public.cake_flavors (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  name        text not null,
  description text not null default '',
  tier        smallint not null check (tier between 1 and 9),
  tags        text[] not null default '{}',     -- manjar, chocolate, fruta, panqueque
  available   boolean not null default true,
  sort        integer not null default 0
);

-- Carta, tartas enteras y gift cards en una sola tabla.
create table if not exists public.menu_items (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  kind        text not null default 'carta' check (kind in ('carta','tarta_entera','gift_card')),
  category    text not null,
  name        text not null,
  description text not null default '',
  price       integer check (price is null or price > 0),  -- null = por confirmar
  available   boolean not null default true,
  sort        integer not null default 0
);
create index if not exists menu_items_kind_idx on public.menu_items (kind, category, sort);

-- Parámetros editables sin tocar código.
create table if not exists public.settings (
  key   text primary key,
  value jsonb not null
);

-- ───────── Pedidos ─────────
create table if not exists public.orders (
  id             uuid primary key default gen_random_uuid(),
  number         bigint generated always as identity,
  kind           text not null check (kind in ('torta','tarta_entera','gift_card')),
  customer_name  text not null check (char_length(customer_name) between 2 and 120),
  customer_phone text not null check (char_length(customer_phone) between 8 and 20),
  customer_email text,
  pickup_date    date,
  pickup_slot    text,
  notes          text not null default '',
  total          integer not null check (total >= 0),
  status         text not null default 'pendiente_pago'
                 check (status in ('pendiente_pago','pagado','en_preparacion','listo','entregado','cancelado')),
  mp_preference_id text,
  mp_payment_id    text,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index if not exists orders_status_idx on public.orders (status, created_at desc);
create index if not exists orders_pickup_idx on public.orders (pickup_date);

create table if not exists public.order_items (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid not null references public.orders(id) on delete cascade,
  description text not null,
  unit_price  integer not null check (unit_price >= 0),
  qty         integer not null default 1 check (qty between 1 and 50)
);
create index if not exists order_items_order_idx on public.order_items (order_id);

create or replace function public.touch_updated_at() returns trigger language plpgsql as
$$ begin new.updated_at = now(); return new; end $$;
drop trigger if exists orders_touch on public.orders;
create trigger orders_touch before update on public.orders
for each row execute function public.touch_updated_at();

-- ───────── Seguridad (RLS) ─────────
alter table public.admins       enable row level security;
alter table public.cake_prices  enable row level security;
alter table public.cake_flavors enable row level security;
alter table public.menu_items   enable row level security;
alter table public.settings     enable row level security;
alter table public.orders       enable row level security;
alter table public.order_items  enable row level security;

-- Lectura pública del catálogo (solo lo disponible).
create policy "catalogo_precios_lectura" on public.cake_prices  for select using (true);
create policy "catalogo_sabores_lectura" on public.cake_flavors for select using (available or public.is_admin());
create policy "catalogo_carta_lectura"   on public.menu_items   for select using (available or public.is_admin());
create policy "settings_lectura"         on public.settings     for select using (true);

-- Escritura del catálogo: solo admins.
create policy "precios_admin"  on public.cake_prices  for all using (public.is_admin()) with check (public.is_admin());
create policy "sabores_admin"  on public.cake_flavors for all using (public.is_admin()) with check (public.is_admin());
create policy "carta_admin"    on public.menu_items   for all using (public.is_admin()) with check (public.is_admin());
create policy "settings_admin" on public.settings     for all using (public.is_admin()) with check (public.is_admin());

-- Pedidos: nadie crea ni lee desde el navegador (los crea el servidor con la
-- service role, que recalcula los precios). Los admins los ven y los gestionan.
create policy "pedidos_admin_lectura"    on public.orders      for select using (public.is_admin());
create policy "pedidos_admin_update"     on public.orders      for update using (public.is_admin()) with check (public.is_admin());
create policy "items_admin_lectura"      on public.order_items for select using (public.is_admin());
create policy "admins_lectura_propia"    on public.admins      for select using (user_id = auth.uid());
