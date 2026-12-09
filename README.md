# TierList

Aplicación web (React + Vite + Supabase) para crear, publicar y explorar Tier Lists, con copia de trabajo temporal.

## Puesta en marcha
1. Crea un proyecto en https://supabase.com y ejecuta `supabase/schema.sql` en el SQL Editor (tablas, políticas RLS, funciones, bucket `assets` y las 5 Tier Lists iniciales).
2. `cp .env.example .env` y completa `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` (Settings > API).
3. `npm install` y `npm run dev` (Node 18+). Producción: `npm run build`.

## Notas de diseño
- El MVP: 5 listas iniciales (`destacada = true`), catálogo, búsqueda por nombre (`ilike`), elementos de texto o imagen y movimiento entre categorías en una copia local (nunca se escribe en el servidor).
- La clave de eliminación se guarda con hash (bcrypt) y la columna no es legible desde el cliente; crear/eliminar pasan por las funciones `crear_tierlist` y `eliminar_tierlist`.
- Se agregaron `id_tierlist` a categorías y elementos, y `id_categoria` a elementos (ubicación inicial), para poder relacionar las entidades del diagrama.
- En móvil, toca un elemento y luego la fila (además de arrastrar y soltar).
