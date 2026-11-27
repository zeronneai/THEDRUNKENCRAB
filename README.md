# The Drunken Crab

Sitio, app de pedidos, cobros y portal de **The Drunken Crab** (North Hollywood y Santa Barbara, CA).
**Stack:** Next.js 15 · Tailwind · Supabase (base de datos y fotos) · Stripe Checkout. Es un sistema propio: no depende de ninguna otra plataforma.

## Qué hay

| Parte | Dónde |
|---|---|
| Sitio: hero, "arma tu bolsa" (marisco, salsa, picor), menú, salsas, fotos, sucursales | `/` |
| App de pedidos (instalable en el celular): para recoger o a domicilio, bolsa, propina, forma de pago | `/order` |
| Seguimiento del pedido para el cliente (estado en vivo y recibo) | `/track/<id>` |
| Portal del equipo | `/portal` |

## Portal (`/portal`)

| Sección | Qué hace | Quién |
|---|---|---|
| Inicio | Pedidos en curso, ventas del día, por cobrar en mostrador, inventario bajo, precios de mercado sin poner | Todos |
| Pedidos | Pantalla de cocina: avanza el estado, marca pagado, cancela. Se actualiza sola y suena con pedido nuevo | Todos |
| Menú y fotos | Subir o cambiar fotos, precios, descripción, opciones (salsas, acompañantes, tamaños), agotado, precio de mercado del día, platillos nuevos | Dueño (el staff solo marca agotados) |
| Inventario | Existencias con mínimos, entradas, salidas, merma, conteos, lista de compras por proveedor | Todos (costos solo dueño) |
| Facturas y margen | Facturas de proveedor con foto, compras por categoría y proveedor, margen contra ventas en línea | Dueño |
| Pagos y costos | Formas de pago permitidas (tarjeta en línea, pagar al recoger, pagar al repartidor), impuesto, cargo por servicio, propinas, costo y mínimo de envío, envío gratis, códigos postales, tiempos, pausa de pedidos, aviso | Dueño |

## Cómo se cobra
- **Tarjeta en línea:** el cliente paga en una página segura de Stripe y el dinero cae en la cuenta de Stripe del restaurante. El pedido llega como "Pagado".
- **Pagar al recoger:** el pedido llega como "Cobrar"; al pagar en mostrador se marca pagado.
- **Pagar al repartidor:** igual, para envíos (viene apagado).
- El dueño prende o apaga cada opción en Pagos y costos. Los totales siempre se calculan en el servidor con el menú guardado.
- Reembolsos: se hacen desde el panel de Stripe. Cancelar un pedido en el portal no devuelve el dinero por sí solo.

## Modo muestra (sin configurar nada)
Sin variables de entorno todo funciona de punta a punta para enseñarlo: pedir, pagar (paso simulado, no se cobra), seguir el pedido, verlo en cocina, cambiar precios y fotos, inventario y facturas. Los datos viven **en ese navegador**: un pedido hecho en un celular no aparece en el portal abierto en otra computadora. Portal: cualquier nombre y la clave `demo`. En Pagos y costos hay un enlace para reiniciar los datos de muestra.

## Para salir en vivo
1. **Base de datos:** crear un proyecto en Supabase, correr `supabase/schema.sql` y poner `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY`.
2. **Cobros:** poner `STRIPE_SECRET_KEY` de la cuenta del restaurante y crear el webhook `https://<dominio>/api/stripe/webhook` (evento `checkout.session.completed`) con su `STRIPE_WEBHOOK_SECRET`.
3. **Accesos:** `PORTAL_PASSWORD`, `STAFF_PIN` y `PORTAL_SECRET`.
4. Entrar al portal y revisar Menú y Pagos y costos. Todo está en `.env.example`.

## Por confirmar con el restaurante
- **Precios de mercado (MKT):** Crawfish, Snow Crab Legs, King Crab Legs y Lobster no tienen precio en su sitio. Salen como "MKT, llama por el precio" y no se venden en línea hasta que el dueño ponga el precio del día en el portal.
- **"Choice of side":** su menú no dice qué acompañantes aplican. Se pusieron Regular Fries, Cajun Fries, Sweet Potato Fries y Rice sin cargo; se edita en el portal.
- **Raw Oysters:** su menú dice que no están disponibles para llevar; quedaron como "solo en el local".
- **Impuesto 9.75%**, envío $5.99, mínimo $25 y tiempos (25 y 45 min) son valores iniciales, no datos del restaurante.
- **Santa Barbara:** se muestra como sucursal, pero los pedidos en línea usan el menú y la dirección de North Hollywood. Su horario del viernes aparece con dos horas de apertura en el sitio actual (3:30 y 4:00 PM).
- **Menú de bebidas:** no se cargó.
- **Envío:** el sistema cobra una tarifa fija y limita por código postal. No despacha repartidores; la entrega la hace el restaurante.
- **Instagram:** no se enlazó (falta la URL).

## Dónde se edita
`src/lib/site.ts` (sucursales, horarios, teléfonos) · `src/lib/menu.ts` (menú y ajustes iniciales) · `src/components/TipsyCrab.tsx` (mascota) · `public/photos`, `public/brand` (fotos y logo).

## Fuentes
Menú, precios, horarios, direcciones y fotos: thedrunkencrab.com (noviembre 2026). Logo: archivo entregado por el cliente.
