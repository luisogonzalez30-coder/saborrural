# Contexto de Sabor Rural para cualquier sesión de Claude

Léelo entero antes de trabajar. Es la memoria común entre conversaciones: lo que no esté escrito aquí o en `conocimiento.md` y `carta.md`, otra sesión no lo sabe. Actualizado el 30-oct-2026.

## El negocio
- **Sabor Rural**: cafetería y pastelería en Ruta J-60 km 95, Sector Lora, Licantén, Región del Maule, Chile.
- WhatsApp +56 9 9210 1764 · Instagram @sabor_rural.
- Tienda Shopify: `saborruralcafeteria.myshopify.com`.
- Página de enlaces (la de la bio): https://luisogonzalez30-coder.github.io/saborrural/ (`index.html`).
- Horario: lunes a viernes 9:00–21:00, sábado y domingo 14:00–21:00.

## REGLA DE DIRECCIÓN EN CREATIVOS (fijada por el usuario el 3-nov-2026)
- En reels, fotos, historias y captions escribir **siempre "Ruta J-60 km 95, Licantén"**. NO poner "frente a Lora", "sector Lora" ni "Costa Maule" como referencia: confunde a la gente. Tampoco WhatsApp como llamado a la acción: **la reserva y el pedido van por la página web (link en la bio)**.
- Los creativos ya publicados no se pueden editar desde la API; los programados pendientes del calendario ya se corrigieron.

## ESTILO VISUAL DE LAS PIEZAS (aprobado por el usuario el 3-nov-2026; no cambiarlo)
- **Tipografía de marca (archivos en `enlaces-assets/`)**: títulos Bricolage Grotesque 800 (`bricolage800.ttf`), texto Hanken Grotesk 700 (`hanken700.ttf`), acento manuscrito Caveat 700 (`caveat700.ttf`) para una palabra o frase corta. **No usar DejaVu ni serifas.**
- **Colores**: fondo oscuro `#0C0D0F`, crema `#F3F1EA`, rosa `#F59AAC` (acento principal; `#E2587C` para énfasis), gris `#A9ABA3`, tarjetas `#1A1C21`. El acento es **rosa siempre** (no dorado).
- **Marco y logo**: marco fino rosa con esquinas redondeadas (inset 22 px, 3 px) y logo circular arriba a la izquierda (`enlaces-assets/logo.png`, ~11% del ancho). Referencia: post "Encarga tu torta". En reels, el mismo marco y logo sobre el video.
- **Fotos**: mostrarlas completas y a escala natural, con esquinas redondeadas. No hacer zoom ni recortes que las agranden (se ven falsas/pixeladas).
- Mejor referencia de código: `herramientas/dia-sandwich.py`.

## Estrategia de Instagram (7-nov-2026) — ver `PLAN-INSTAGRAM.md`
- (v2, 7-nov) Los reels de video van **limpios**: sin marco, degradado, logo ni botón falso; texto de 5 palabras o menos, y audio. En prueba A/B 14 días. Plan completo y guiones: `PLAN-INSTAGRAM.md`.
- El contenido real (foto/video del producto) rinde ~4,4 veces más que las plantillas de texto (≈1.550 vs ≈350 vistas). Regla: ≥70% de las piezas con producto real; texto máximo 6 palabras; sin botones falsos; gancho en el primer segundo; reels siempre con audio; una sola acción por pieza.
- Perfil: nombre `Sabor Rural | Cafetería y Pastelería`, bio y links nuevos, fijados y destacadas (portadas en `media/perfil/`). Detalle en el plan.

## Cómo quiere el usuario que se trabaje
- Español, directo, sin saludos ni relleno. Tablas y viñetas, no bloques largos.
- **No inventar datos** (precios, sabores, horarios). Los hechos están en `conocimiento.md` y `carta.md`.
- Matemática exacta en precios. Marketing para Chile, enfocado en video corto orgánico (Reels, TikTok).
- Si algo falla, decirlo con claridad. No dar por hecho lo que no se verificó.

## Dónde está cada cosa
| Carpeta o archivo | Qué es |
|---|---|
| `calendario.json`, `estado.json` | Calendario de Instagram y registro de lo publicado |
| `publicar.mjs`, `.github/workflows/vigia.yml` | Publicador automático: cada ~4 min publica lo vencido |
| `media/` | Fotos, historias y reels |
| `media/como-encargar-torta/` | Video "Cómo encargar tu torta" (móvil y escritorio, con la voz del usuario) |
| `tema-v12/` | Código del tema de Shopify (`sections/sr-*.liquid`, `archivos/`) |
| `.claude/skills/InstaAgente` | Reglas y módulos para Instagram |

## Instagram
- Para publicar "ahora": agregar a `calendario.json` una entrada con `fecha` pasada (formato `2026-10-30T19:36:00-03:00`), `tipo` (`feed`, `story` o `reel`), `media` y `caption`. Hacer commit y push a `main`; el vigía lo publica en unos minutos y lo anota en `estado.json`.
- **Reels:** H.264 High, 1080x1920, unos 8 Mbps, audio AAC 48 kHz, `+faststart`. Un archivo con bitrate bajo y audio a 96 kHz fue rechazado una vez (error 2207076).
- Instagram **no permite borrar** publicaciones por API. Hay que borrarlas a mano en la app.
- No más de 1–2 reels por día. Los captions terminan con link en la bio, dirección y WhatsApp.

## Shopify (tema)
- Tema publicado al 30-oct: **v31**. Borrador: **v32** (botón "Activar sonido" del video). Nunca publicar el **v27**.
- No se puede escribir en el tema publicado. Procedimiento: duplicar el tema, subir archivos con `themeFilesUpsert` (tipo URL a `raw.githubusercontent.com/luisogonzalez30-coder/saborrural/<SHA>/tema-v12/...`), verificar con `checksumMd5`, y **el usuario publica**.
- Archivos (videos, imágenes) van a Contenido > Archivos con `fileCreate` o `fileUpdate`.
- Antes de tocar nada, comprobar con `get-shop-info` que la tienda conectada es "Cafetería Sabor Rural". Una vez la conexión apuntó a otra tienda.
- La página de tortas (`sr-tortas-lista.liquid`) tiene un bloque "Cómo encargar" con el video; usa `sr-como-encargar-movil.mp4/.jpg` y `sr-como-encargar-escritorio.mp4/.jpg`.

## Pendientes (30-oct-2026)
1. **Usuario:** publicar el tema v32.
2. **Reconectar Shopify a Sabor Rural** y subir los videos y portadas corregidos de `tema-v12/archivos/sr-como-encargar-*` (el video corregido arranca en movimiento; la tienda aún tiene la versión anterior).
3. **Usuario:** borrar de Instagram el reel horizontal https://www.instagram.com/reel/DfGGU_DDLeK/ (quedó el vertical https://www.instagram.com/reel/DfGPLiRkeqA/).
4. `media/r6-limon.mp4` está listo y sin programar.
5. Pendientes antiguos: confirmar horarios de retiro, `responder.yml` en rojo por créditos de Anthropic.

## Google Flow (generación de video con IA)
- Es un MCP **local** del PC del usuario (`C:\Users\Administrador\flow-mcp`). Solo funciona en la pestaña **Code** de la app de escritorio, en un chat nuevo, con el PC encendido y Chrome de Flow abierto con un proyecto. No funciona desde la nube.
- Herramientas: `flow_status`, `flow_generate`, `flow_wait`, `flow_cancel`, `flow_retry`, `flow_assets`, `flow_download`, `flow_agent_images`, `flow_edit`, `flow_continue`, `flow_trash`, `flow_character`, `flow_character_edit`, `flow_characters`, `flow_techniques`, `flow_narrate`, `flow_voices`, `flow_assemble`, `flow_transcribe`, `flow_captions`.
- Estado: plan PRO, 543 créditos (30-oct-2026).
- Regla: llamar `flow_status` primero, **decir el costo en créditos y esperar la aprobación del usuario** antes de generar.
- Partir siempre de **fotos reales** del local; la IA puede deformar las tortas. Fotos útiles: `media/04-jue-tortas-bluey-paw.jpg`, `media/02_cookies_feed.jpg`, `media/02-mar-tarta-pistacho.jpg`.
- Lo generado se guarda en `media/` y se publica solo si el usuario lo pide.

---
# ANEXO: historial detallado de decisiones (hasta el 30-oct-2026)

## Preferencias y correcciones del usuario (respetarlas)
- Quiere ver **imágenes y videos antes de publicar** ("muéstrame los creativos"). Mostrarlos con una hoja de contacto o enviando el archivo.
- Rechazó un collage y una torta en forma de corazón para el feed ("se ven feas esas tortas, busca otro producto"). Usó sus propias fotos de tortas Bluey y Paw Patrol, con el texto: "Tu idea, hecha realidad. 🎂 La realizamos aquí con cariño, profesionalismo y materiales de la más alta calidad".
- Probé quitar el fondo de las fotos con una herramienta local: el resultado fue malo (fotos con letrero o plato). Descartado. El usuario dijo "No lo hagas" a probar una herramienta de pago más fuerte. Recomendación pendiente: tomar fotos nuevas de tortas sobre fondo oscuro con rosado, para que la página se vea armoniosa.
- Pidió que el video de la página **arrancara en movimiento** ("parece una imagen"). Se corrigió.
- Le gusta el resultado cuando dice "Quedó hermoso" o "Me encantó". Los textos de los captions: cálidos, cortos, con emoji y hashtags regionales.
- Preguntó si automatizar Instagram baja el alcance: no se penaliza el método oficial por API. Lo que cuesta alcance: no poder usar la música o audios de moda de Instagram, publicar varias piezas el mismo día, y el formato horizontal. Recomendé 1 o 2 reels por día y subir a mano 1 o 2 reels por semana con audio de moda.

## Precios y productos verificados
- Kuchen, pies y tartas: **solo pieza entera**. Kuchen y tartas $17.000 completos; **tarta de chocolate y pistacho $19.000**; **Banoffee $19.000** (corregido en Shopify el 30-oct desde $17.000).
- Producto Shopify `kuchen-tarta-entera` (id 15267123331147), opción Sabor con 11 variantes: Kuchen Berries, Frambuesa, Frutilla, Manzana canela, Nuez, Pie de limón, Pie de coco, Banoffee, Tarta snickers, Tarta chocolate pistacho, Frambuesa miga.
- Tortas por encargo: producto `torta-encargo`, 28 sabores × 6 tamaños (15, 20, 25, 30, 35, 40 personas). Ejemplos: Durazno 20 personas $34.000; Lúcuma manjar 30 personas $54.000. Más de 40 personas, diseños, fondant: por WhatsApp. Mínimo 3 días completos de anticipación; retiro gratis en el local; pago en línea con Mercado Pago.
- Gift cards: colección `gift-cards` (id 513179222091), productos 15266881142859, 15267123200075, 15266881175627, 15266881208395.

## Shopify: detalles técnicos
- Tema Horizon con secciones propias `sr-*`. Temas: v29 (189616422987), v30 que pasó a llamarse **v31** (189617242187, hoy publicado), **v32** (189632053323, borrador con botón de sonido), v28 (189601873995), v27 (189600923723, **nunca publicar**).
- Las colecciones deben estar publicadas en el canal "Tienda online" (Publication 223343116363) con `publishablePublish`, o `collections['handle']` queda vacío en Liquid y las gift cards no aparecen.
- `fileCreate` con `contentType: IMAGE` para imágenes y `FILE` para mp4 (queda como GenericFile y se usa con `file_url`). Para reemplazar uno existente: `fileUpdate` con `originalSource`.
- Ids de archivos del video: móvil GenericFile 46237824647243, escritorio GenericFile 46237824680011, portadas MediaImage 46237824581707 (móvil) y 46237824614475 (escritorio).
- Redirect `/bio` (id 434835849291). Dominio principal para todos los links: `https://saborruralcafeteria.myshopify.com/...`.
- Algunos campos de GraphQL están en desuso: usar `publishedOnPublication`, `productByIdentifier(identifier:{handle:...})`.
- Modo liviano `html.sr-lite` (`sr-lite.css`): apaga animaciones y filtros. El video de cookies y el del bloque "Cómo encargar" no se descargan solos con modo liviano, ahorro de datos, 2G o `prefers-reduced-motion`; en ese caso muestran portada y botón de play.
- Sección de cookies (`sr-cookies.liquid`): video de fondo en bucle y difuminado (`sr-cookies-bg.mp4`); portada del taller de galletas `sr-taller-galletas-2.jpg` en `page.talleres.json`.
- Gift cards (`sr-gift-page.liquid`): tarjetas con colores `gp-c1..4`, destello y botón crema. Quedó pendiente un detalle: el subtítulo del botón dice "paga por WhatsApp" aunque ya cobra en línea.
- Kuchen (`sr-kuchen.liquid`, `snippets/sr-kc-chip.liquid`): chip "Entera $X" y sin selector de modo.

## Página de enlaces (`index.html`, bio de Instagram)
- Orden: carta, "Encarga tu torta" (tono rosado transparente, debajo de la carta, lleva **directo a la página de tortas**), torta de novios, gift cards, kuchen. Todos los links van al dominio principal.
- Quedó opcional: botón "Cotiza por mayor" y poner el link `/bio` en el perfil.

## Instagram: historial relevante
- Feed 12:30 de las tortas infantiles (Bluey y Paw Patrol) publicado el 29-oct.
- Reel "por mayor" de las cookies (escena del limón, dirigido a negocios): `media/r7-mayor.mp4`, publicado: https://www.instagram.com/reel/DfFIk6ACQlk/. Versión para clientes: `media/r6-limon.mp4`, sin programar.
- Reel "Cómo encargar tu torta": horizontal (borrar a mano) https://www.instagram.com/reel/DfGGU_DDLeK/ y vertical https://www.instagram.com/reel/DfGPLiRkeqA/.
- Hoy (30-oct): historia 07:30 (publicada), feed 12:30 `02_cookies_feed.jpg`, reel 19:30 `r-cookies.mp4`. Mañana (31-oct): historia 07:30, feed 12:30 tarta de pistacho, reel 19:30 `r-tartas.mp4`.
- El vigía (`vigia.yml`) se relanza cada ~5 h 40 y tiene un cron cada 3 h; hace `git pull` cada ciclo.
- Un reel con video a 1,4 Mbps y audio a 96 kHz falló (2207076); recodificado a 8 Mbps y audio 48 kHz funcionó.

## Cómo se hizo el video "Cómo encargar tu torta"
- No se grabó la tienda en vivo (desde el entorno de nube no se alcanza el dominio de la tienda). Se construyó una **réplica local de la página de tortas** con su código real: `herramientas/video-como-encargar/build_page.py` convierte `sr-tortas-lista.liquid` a HTML (fuentes Bricolage Grotesque y Hanken Grotesk de `enlaces-assets/`, fotos de obra) y `director.cjs` (Playwright) graba cuadro a cuadro: desplazamiento, toques, calendario y horario simulados, mensaje y resumen. `music.py` genera la música suave original.
- Versiones: móvil 1080x1920 (viewport 360x640 a 3x) y escritorio 1920x1080 (1280x720 a 1,5x). Mismo guion y mismos tiempos.
- **Voz del usuario** (`media/como-encargar-torta/voz-original.opus`): se transcribió con ElevenLabs (unos 7 centavos de dólar) para sincronizar. Texto: "¿Estás buscando una torta para una ocasión especial? En Sabor Rural encargarla es muy fácil y puedes hacerlo a través de nuestra página web. Primero, elige el tamaño que necesitas. Tienes opciones desde quince hasta cuarenta personas. Después, descubre nuestros veintiocho sabores. Puedes filtrar por manjar, chocolate o fruta, ver qué incluye cada torta y conocer su precio al instante. Luego, personaliza tu pedido. Selecciona la fecha y el horario que pasarás a retirarla. Si quieres, agrega un mensaje especial para tu torta y quién será el encargado de retirarla. Ya casi está. Revisa los detalles, paga de forma segura a través de nuestra plataforma y listo. Tu pedido queda agendado. Y lo mejor, puedes retirar tu torta gratis en nuestro local. Entra en nuestra web y encarga la tuya. En Sabor Rural hacemos especiales tus momentos importantes."
- Sincronía: 0 s portada; 9 s paso 1; 15,4 s paso 2; 26,2 s paso 3; 37,2 s resumen; 48,7 s tarjeta final; total 55,6 s. Mezcla: voz con compresión y música suave que baja cuando habla.
- Los valores que se ven (Lúcuma manjar, 30 personas, $54.000) y el texto "Elige una fecha desde el 02/11/2026" son de la fecha de grabación; hay que regrabar si cambian.

## Notas sobre servicios conectados
- **ElevenLabs** (Veo 3.1, Kling, Seedance, Runway, voces), **Artlist** y **Higgsfield** están conectados a la cuenta. Generan video con créditos propios.
- **Google Calendar** y **Drive** conectados. **Google Compute Engine** e **imagen** piden reconectar.
- La conexión de Shopify cambió varias veces de tienda ("LOG-In Spa", "Págacuandollegue" y por último Sabor Rural). Verificar siempre con `get-shop-info`.
- Sandbox de la nube: no alcanza el dominio de la tienda ni claude.ai; GitHub raw sí.

## Calendario pausado (7-nov-2026)
- Por orden del usuario se pausó toda la publicación automática: las 17 piezas pendientes pasaron de `calendario.json` a `calendario-pausado.json` (los ids ya publicados siguen en `calendario.json` y `estado.json`). Para reactivar una pieza, devolver su entrada a `calendario.json` con fecha nueva. No agregar nada a `calendario.json` hasta que el usuario lo autorice.

## Zona segura en reels e historias (8-nov-2026)
- El logo NO va pegado al borde superior: Instagram pone ahí el nombre de la cuenta y el audio, y lo tapa. En 1080×1920, el **logo blanco (con sombra suave, ~120 px) va en x=40, y≈310**, y todo el texto fuera de los primeros 250 px y de los últimos 400 px. El texto no debe cruzarse con el logo. Referencia: `herramientas/rosa/build.py`.

## Navidad en la web (pedido del 9-nov-2026) — pendiente
- El usuario quiere transformar la página web con un banner/ambiente navideño para que la gente reserve **torta navideña, kuchen y más**. Va a enviar una **imagen de referencia** que debe ir en el banner. Esperar esa imagen antes de diseñar.
- Plan: sección nueva `sr-navidad-banner.liquid` (banner superior + hero con cuenta regresiva y botones a tortas y kuchen) en `tema-v12/sections/`, probada en un tema **no publicado** (borrador v32); el usuario publica. Estilo de marca (Bricolage/Hanken/Caveat, `#0C0D0F`, crema, rosa) con acentos navideños discretos.
- Datos por confirmar con el usuario antes de escribir: fecha límite de pedidos, productos y precios navideños (solo los de `carta.md` o los que él entregue), horarios del 24, 25 y 31 de diciembre y 1 de enero, y si hay despacho.
- Bloqueo al 9-nov: el conector de Shopify de esta sesión apunta a otra tienda (Pokeworld, www.maulestore.com), no a Sabor Rural. No escribir en ella.
- (9-nov, avance) Banner navideño **listo en el repositorio, sin subir a Shopify**: sección `tema-v12/sections/sr-navidad.liquid` (barra roja, hero con foto de la torta roja de corazón, cuenta regresiva a Navidad, botones a `/pages/tortas` y `/products/kuchen-tarta-entera`), agregada al inicio de `tema-v12/templates/index.json`; foto `tema-v12/archivos/sr-navidad-torta.jpg`; vistas previas en `media/fotos/nv-*.png`. Para subirlo: reconectar Shopify a Sabor Rural, duplicar el tema, subir sección + plantilla + foto (fileCreate), verificar checksum y que el usuario publique.
- (10-nov) **Banner de Navidad SUBIDO a Shopify** en el tema no publicado **v33 "Sabor Rural v33 (banner de Navidad)"**, id 190016946251 (duplicado de v32). Sección `sections/sr-navidad.liquid` (md5 81924ffb42e812b585b4cd871b672f51) y `templates/index.json` con `navidad` primero. Foto `sr-navidad-torta.jpg` creada en Archivos (MediaImage 46347523522635). Vista previa: `https://saborruralcafeteria.myshopify.com/?preview_theme_id=190016946251`. **El usuario debe revisarlo y publicarlo** (Tienda online > Temas). Lección: el `default` de un setting tipo `url` no puede ser una ruta; usar `| default:` en liquid. Con el conector "Shopify" (no el del plugin small-business) y `themeFilesUpsert` tipo URL con SHA del commit.
- (10-nov) **Banner de Navidad v2 subido al tema v33** (190016946251): guirnalda con luces, esferas, nieve, 3 fotos polaroid y carrusel con las **11 fotos** enviadas el 9-nov (`tema-v12/archivos/sr-nav-01..11.jpg`, ya en Archivos de Shopify). Sección md5 bb5f1d93b31a2327772bb5e43544e9e8 (commit 45ee077). Reglas aprendidas de Shopify: el label de un setting máx. 70 caracteres; no se permiten filtros dentro de corchetes (`cs[p | x]`); un `url` no admite default de ruta. Si `themeFilesUpsert` tipo URL "no hace nada", hay un error de validación: reintentar con tipo TEXT para ver el mensaje. **El usuario no quiere piezas repetidas con una sola foto: usar siempre todas las fotos que envía.**
- (10-nov) **Tema v33 (banner de Navidad) fue PUBLICADO por el usuario** (es el MAIN). Cambios de dirección ("Sector Lora" fuera de textos, enlace de Maps y datos estructurados) en el tema **v34** (190047912011, sin publicar). Videos "Cómo encargar" **regrabados sobre la tienda real** (sin "Sector Lora", voz reparada, logo en el cierre): móvil ya subido a Archivos (GenericFile 46237824647243 y poster 46237824581707); escritorio en proceso. Herramienta: `herramientas/video-como-encargar/director-voz.cjs` (en escritorio la página hace scroll dentro de `.page-wrapper`). La tienda fuerza `width=980` en el celular (snippet meta-tags). Auditoría completa y plan de 90 días: `AUDITORIA-Y-PLAN-CRECIMIENTO.md`.

## v35 (versión móvil adaptable) — 12-nov-2026
- Tema v35, id 190119936075, SIN publicar. Viewport `width=device-width` (antes 980 fijo). Vista previa: https://saborruralcafeteria.myshopify.com/?preview_theme_id=190119936075
- Revisado en 390 px: sin desborde horizontal en home, tortas, carta, talleres, regala, kuchen, galleta, cafés, carrito.
- Dirección corregida también en `sr-footer` y `sr-llegar` (ahora en el repo) y alt del logo sin "Costa Maule". Solo queda "Sector Lora $1.000" como nombre de zona de reparto.
- Contraste de producto/carrito arreglado con CSS al inicio de `sr-header.liquid` (secciones `color-custom-*`). Pendiente menor: etiqueta "Sabor" del selector sigue algo tenue.
- Al publicar v35, v34 queda obsoleto (v35 parte de v34).

## Reconstrucción en tienda nueva — 15-dic-2026
- La tienda original `saborruralcafeteria.myshopify.com` devuelve 402 (plan sin pagar; el usuario no la va a pagar). Sabor Rural se reconstruyó en la tienda conectada al conector Shopify: **`grwmk6-nt.myshopify.com`** (plan Basic, moneda EUR, país España).
- Tema **"Sabor Rural v35"**, id 212064469335, SIN publicar (duplicado de Horizon + `sr-*` del commit 4346311). 6 plantillas y 37 assets verificados por checksum; header/footer-group reemplazados por `sr-header`/`sr-footer`.
- Productos (ACTIVE y publicados en Online Store): `torta-encargo` (168 variantes), `kuchen-tarta-entera` (11; "Frambuesa miga" a 17000 es **supuesto**), `kuchen` (5 × 3000), `pie-de-limon`, `pie-de-coco`, `banoffee`, `tarta-snickers`, `tarta-chocolate-pistacho`, `gift-card-10000/15000/20000/30000` (productos normales: las gift cards nativas requieren activarse en el admin).
- Colecciones `dulces` y `gift-cards`; páginas `tortas`, `carta`, `talleres`, `gift-cards` con su plantilla; redirect `/bio` → `/`; 20 archivos en Files (sr-nav-*, videos, logo y terraza tomados de `enlaces-assets/`).
- **Faltan** (existían solo en la tienda vieja, no están en el repo): secciones `sr-cafe`, `sr-eventos`, `sr-faq`, `sr-novios` (referenciadas por `index.json`, hoy no se muestran); fotos `sr-g-*.jpg` (galería de tortas), `sr-cook-*.jpg`, `sr-encargo-corazon.jpg`.
- **Pendiente del usuario:** moneda de la tienda a CLP + medio de pago (Mercado Pago); activar gift cards nativas; publicar el tema v35; quitar contraseña de la tienda si la tiene; enviar las fotos faltantes. Los enlaces con `saborruralcafeteria.myshopify.com` (index.html, conocimiento.md, bio) **no se cambian hasta publicar** el tema y tener dominio definitivo.

## Sitio propio (reemplazo de Shopify) — 16-dic-2026
- Código en `web/` (Next.js 15 + Supabase + Mercado Pago Checkout Pro, para Vercel). Guía completa y pasos de despliegue en `web/README.md`.
- Verificado en local contra Postgres real + PostgREST: `schema.sql` y `seed.sql` (idempotentes), RLS (anon no escribe ni lee pedidos; admin sí), `npm run build`, API de pedidos (precio recalculado en servidor, fecha mínima, honeypot, slugs ajenos), webhook de MP (secreto, monto, idempotencia) y vistas en celular. **No probado:** login de admin (requiere Supabase Auth real) ni pago real con Mercado Pago.
- Pendiente del usuario: crear proyecto Supabase, token de Mercado Pago, proyecto Vercel con Root Directory `web`, dominio. Confirmar precio de "Frambuesa miga" (supuesto 17.000).
- (16-dic) **Supabase creado**: proyecto `sabor-rural`, ref `fmrahlynywblbbeawrvc`, región sa-east-1 (São Paulo), organización FlujoAI (plan gratis). `schema.sql` y `seed.sql` ya aplicados (28 sabores, 24 precios, 86 ítems, 10 ajustes). URL: https://fmrahlynywblbbeawrvc.supabase.co. Falta: usuario admin + fila en `admins`, claves en Vercel (la service role/secret key se copia a mano del panel; nunca al repo).
- (16-dic) **Vercel**: proyecto `sabor-rural-web` (id prj_AEYmUg6fV665cpDXLqpqJKNxPnAD, equipo redes8), Root Directory `web`, Node 22, repo conectado (auto-deploy en cada push a `main`). En vivo: https://sabor-rural-web-redes8.vercel.app. Variables cargadas: URL y clave pública de Supabase, SITE_URL. **Faltan** (secretas, las pone el usuario): `SUPABASE_SERVICE_ROLE_KEY`, `MP_ACCESS_TOKEN`, `MP_WEBHOOK_SECRET`; sin ellas el sitio se ve pero no se pueden crear pedidos. Falta crear el usuario admin y su fila en `admins`.

## Home con banner, mosaico y fotos propias — 16-dic-2026
- `web/`: banner rotativo (6 láminas, foto completa sobre fondo difuminado), cinta animada, mosaico de 17 tortas, sección café, tira de cookies, vitrina de tartas, carta por categorías y botón flotante de WhatsApp (+56 9 9210 1764, solo consultas).
- Fotos en `web/public/img/g/` (manifiesto en `web/src/lib/fotos.ts`). No se usaron las tortas con nombres de clientes (Sophia, Victoria, Gabriela). Los letreros en las fotos dicen "Costa Maule – Licantén": es la foto, no el texto del sitio.
- Aviso técnico: probar con `127.0.0.1`, no `localhost` (puede resolver a un servidor viejo); si el HTML apunta a assets inexistentes, borrar `.next` y recompilar.

## Home = réplica de la web Shopify anterior — 16-dic-2026
- La home ya no es diseño propio: `web/scripts/portar-tema.mjs` (`npm run portar:tema`) renderiza con liquidjs las secciones de `tema-v12/` (header, hero, carta, kuchen, encargo, regala, talleres, trabajo, cookies, llegar, footer) a `web/src/generated/home.json`. Navidad excluida a pedido.
- CSS base perdido (sr.css, sr-3d…) reconstruido en `web/src/app/sr.css` + `sr-lite.css`; abanicos en `LegacyRunner.tsx`.
- Novios, eventos, café y FAQ no existían en el repo: se escribieron de nuevo en `web/theme-extra/*.html` (+ `sr-extra.css`) solo con datos de `conocimiento.md`; el script los inserta en el orden de `index.json`.

## Páginas con el estilo Shopify — 16-dic-2026
- Todas las páginas públicas usan header/footer del tema (`components/Chrome.tsx`, desde `generated/home.json`).
- `/carta`: liquid en runtime (`lib/legacy.ts`, plantillas en `web/theme/`), precios de Supabase, sin carrito. `/talleres`, `/tortas`, `/gift-cards`: HTML+CSS portados (`generated/pages.json`, `npm run portar:tema`); `/tortas`, `/kuchen`, `/gift-cards` con formularios React (`TortaConfigurator`, `KuchenOrder`, `GiftCards`) que usan las clases originales (tl-*, kc-*, gp-*) y pagan por Mercado Pago vía `/api/orders`.
- Home: el botón de kuchen lleva a `/kuchen`. `liquidjs` ahora es dependencia (no dev).

## Auditoría completa (dic-2026)
- Header: se quitó el botón "Ver la carta"; en móvil hay menú `<details class="menu">` (el nav se oculta bajo 1000px). Se quitaron la barra de acciones rápidas (dock) y la sección Eventos.
- Textos: WhatsApp es solo para consultas; reservas y pedidos van por la web.
- Añadido: favicon/iconos, robots.txt, sitemap.xml, página 404, JSON-LD CafeOrCoffeeShop, h1 en /kuchen y /bio, headers de seguridad (next.config.ts), límite 8 pedidos/10 min por IP en /api/orders (en memoria), áreas táctiles ≥44px, scroll-margin de anclas.
- Quitado: Google Fonts del header (fuentes locales), videos sin uso (−4.8 MB), código muerto (CartaHome, Fotos, lib/fotos, CSS de banner/mosaico).
- Verificado en build local: 320/390/768/1280 sin desbordes, sin imágenes rotas ni errores de consola; flujos torta/kuchen/gift card envían el payload correcto.
- Pendiente del dueño: SUPABASE_SERVICE_ROLE_KEY, MP_ACCESS_TOKEN y MP_WEBHOOK_SECRET en Vercel; usuario admin; NEXT_PUBLIC_SITE_URL cuando haya dominio. Sin esas llaves /pedido/<id> da 500.

## Compra por cotización en WhatsApp (dic-2026)
Por decisión del dueño, los botones de compra (/tortas, /kuchen, /gift-cards) ya no crean pedido ni cobran con Mercado Pago: abren WhatsApp con una cotización formal (folio COT-aammdd-hhmm, cliente, detalle, total CLP, retiro, observaciones). Lógica en `web/src/lib/cotizacion.ts` y `useQuote` en `Checkout.tsx`. La API `/api/orders`, Mercado Pago y `/admin` siguen en el código pero sin uso; no hay registro de cotizaciones en la base. Esto reemplaza la regla anterior "pedidos por la web, WhatsApp solo consultas".

## Estructura por páginas (dic-2026)
- La portada `/` es un menú corto: hero → `explora` (tarjetas con foto a cada sección) → encargo (reel `public/video/tortas.mp4`) → visitanos → footer. Lista en `src/app/page.tsx` (`HOME`).
- Cada sección larga tiene su página: `/novios`, `/cookies`, `/cafe`, `/galeria` (trabajo, 24 fotos), `/visitanos` (reseñas + llegar), `/preguntas`, más `/kuchen`, `/tortas`, `/carta`, `/talleres`, `/gift-cards`. Se arman con `components/SeccionPage.tsx` a partir de `generated/home.json` (la clave `kuchen` debe seguir ahí: /kuchen la consume).
- El portar (`npm run portar:tema`) reescribe los anclas `/#x` a las páginas nuevas. Sección nueva en `theme-extra/sr-explora.html`, estilos `.xp-*` en `sr-extra.css`.
- Visítanos: 4,6 en Google Maps con enlace a la ficha, sin cifra de reseñas ni mapa incrustado, pet friendly, horario. Hero y carta sin pastillas/botones extra.
