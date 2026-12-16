# Sabor Rural — sitio propio (Next.js + Supabase + Mercado Pago)

Reemplaza a Shopify. Sin plantillas ni apps de terceros: el catálogo vive en Supabase, el pago lo hace Mercado Pago Checkout Pro y el sitio se despliega en Vercel.

## Qué reemplaza de Shopify

| Shopify | Aquí |
|---|---|
| Tema Liquid (`sr-*`) | Páginas React en `src/app` + `src/components` |
| Productos y variantes (168 de `torta-encargo`) | `cake_flavors` + `cake_prices` (28 sabores × 6 tamaños, por grupo de precio) |
| Productos simples / colección `dulces` / gift cards | `menu_items` (`kind`: `carta`, `tarta_entera`, `gift_card`) |
| Carrito + checkout | `POST /api/orders` (el servidor recalcula el precio) → Mercado Pago |
| Pedidos del admin | `/admin` (login con Supabase Auth, cambio de estado) |
| Precios/stock en el admin | `/admin/carta` |
| `/pages/*`, `/products/*` | Redirects 308 en `next.config.ts` |

## Estructura

```
web/
├─ supabase/schema.sql      tablas + RLS      (ejecutar 1.º)
├─ supabase/seed.sql        28 sabores, precios, carta   (ejecutar 2.º; generado)
├─ scripts/generar-seed.py  regenera seed.sql desde el tema viejo y carta.md
└─ src/
   ├─ app/                  rutas: / /tortas /kuchen /gift-cards /carta /bio /pedido/[id] /admin
   │  └─ api/orders, api/mp/webhook
   ├─ components/           TortaConfigurator, SimpleOrder, Checkout, Header, Footer
   └─ lib/                  catalog (lectura), orders (validación + precios), mercadopago, dates, supabase/*
```

Seguridad: el navegador **nunca** escribe pedidos ni manda precios; solo manda ids (sabor, personas, slug, cantidad). `src/lib/orders.ts` recalcula todo desde la base. Las tablas de pedidos solo las leen los admins (RLS). La `service_role` solo se importa en archivos con `server-only`.

## Despliegue paso a paso

### 1. Supabase
1. Crea un proyecto en supabase.com (región São Paulo).
2. **SQL Editor** → pega y ejecuta `supabase/schema.sql`, luego `supabase/seed.sql`.
3. **Authentication → Users → Add user**: crea tu usuario admin (correo + contraseña).
4. En el SQL Editor, hazlo administrador:
   ```sql
   insert into public.admins (user_id) select id from auth.users where email = 'TU_CORREO';
   ```
5. **Project Settings → API**: copia `Project URL`, `anon key` y `service_role key`.

### 2. Mercado Pago
1. mercadopago.cl/developers → crea una aplicación (Checkout Pro).
2. Copia el **Access Token de producción** (`APP_USR-…`). Para probar antes, usa el de pruebas.
3. No hace falta configurar el webhook a mano: cada pedido envía su `notification_url`.

### 3. Vercel
1. Sube el repo a GitHub (ya está en `luisogonzalez30-coder/saborrural`, carpeta `web/`).
2. vercel.com → **Add New → Project** → importa el repo → **Root Directory: `web`** (Framework: Next.js se detecta solo).
3. **Environment Variables** (Production y Preview), ver `.env.example`:

| Variable | Valor | Secreta |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL | no |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon key | no |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role key | **sí** |
| `MP_ACCESS_TOKEN` | token de Mercado Pago | **sí** |
| `MP_WEBHOOK_SECRET` | una cadena larga aleatoria (recomendado) | **sí** |
| `NEXT_PUBLIC_SITE_URL` | `https://tu-dominio.cl` (sin `/` final) | no |

4. **Deploy**. Luego **Settings → Domains** → agrega tu dominio y apunta el DNS como indica Vercel.
5. Supabase → **Authentication → URL Configuration**: Site URL = tu dominio.

### 4. Probar
- `/tortas`: elige sabor, fecha y datos → “Pagar y agendar” debe llevarte a Mercado Pago.
- Paga con una tarjeta de prueba → en `/admin` el pedido pasa a **pagado** (por webhook).
- Si no defines `MP_ACCESS_TOKEN`, el pedido queda en “pendiente de pago” y se ve en `/admin` (sirve para operar mientras se configura MP).

## Desarrollo local
```bash
cd web && cp .env.example .env.local   # completa las variables
npm install && npm run dev             # http://localhost:3000
```

## Personalizar
- **Textos, horarios, WhatsApp, días de anticipación, horarios de retiro**: tabla `settings` (Supabase → Table Editor). Sin redeploy (se actualiza en ≤ 1 min).
- **Precios, sabores, carta, disponibilidad**: `/admin/carta`.
- **Diseño**: `src/app/globals.css` (tokens de color y fuentes arriba) y los componentes.
- **Nueva página**: crea `src/app/<ruta>/page.tsx` y envuélvela en `<Shell>`.

## Pendientes / decisiones a confirmar
- **“Frambuesa miga” (tarta entera) está en $17.000 como supuesto**: ajústalo en `/admin/carta`.
- **Anticipación de tartas enteras**: 2 días (`entera_min_days` en `settings`); la de tortas es 4 (= “3 días completos”, igual que Shopify).
- **Gift cards**: se cobran como producto; no generan código ni saldo. Se entregan por WhatsApp tras el pago. Si quieres códigos canjeables con saldo, es una tabla `gift_cards` adicional.
- **Faltan** (existían solo en la tienda vieja): secciones café, eventos, FAQ y novios; galería de tortas y fotos de cookies; talleres/cursos. Agrégalos como páginas nuevas cuando tengas el material.
- Sin correo transaccional: el cliente ve el estado en `/pedido/<id>`. Resend o Supabase Edge Functions lo resolverían.
- Sin límite de tasa por IP en `/api/orders` (hay honeypot). Si hay spam, añade Vercel Firewall o Upstash Ratelimit.
- `npm audit` marca PostCSS dentro de Next 15 (procesa solo el CSS propio, sin entrada de usuarios). Se resuelve al migrar a Next 16.
