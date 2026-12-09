-- Ejecutar en Supabase > SQL Editor
create extension if not exists pgcrypto;

create table tierlist (
  id_tierlist uuid primary key default gen_random_uuid(),
  nombre_tierlist text not null check (char_length(nombre_tierlist) between 1 and 80),
  descripcion text default '',
  fecha_creacion timestamptz not null default now(),
  clave_eliminacion text not null,          -- hash bcrypt, nunca se expone
  destacada boolean not null default false  -- las 5 iniciales del menú de inicio
);
create table assets (
  id_asset uuid primary key default gen_random_uuid(),
  nombre_archivo text not null,
  url_archivo text not null,
  tamano_archivo integer not null default 0
);
create table categorias (
  id_categoria uuid primary key default gen_random_uuid(),
  id_tierlist uuid not null references tierlist on delete cascade,
  nombre_categoria text not null,
  color_categoria text not null default '#888888',
  orden_categoria integer not null default 0
);
create table elementos (
  id_elemento uuid primary key default gen_random_uuid(),
  id_tierlist uuid not null references tierlist on delete cascade,
  id_categoria uuid references categorias on delete set null, -- null = bandeja sin clasificar
  nombre_archivo text not null,   -- texto visible o nombre de la imagen
  id_asset uuid references assets
);

-- Permisos: lectura pública sin exponer la clave de eliminación
alter table tierlist enable row level security;
alter table assets enable row level security;
alter table categorias enable row level security;
alter table elementos enable row level security;
create policy "leer" on tierlist for select using (true);
create policy "leer" on assets for select using (true);
create policy "leer" on categorias for select using (true);
create policy "leer" on elementos for select using (true);
create policy "crear" on assets for insert with check (true);
create policy "crear" on categorias for insert with check (true);
create policy "crear" on elementos for insert with check (true);
revoke all on tierlist from anon, authenticated;
grant select (id_tierlist, nombre_tierlist, descripcion, fecha_creacion, destacada) on tierlist to anon, authenticated;

create or replace function crear_tierlist(p_nombre text, p_descripcion text, p_clave text)
returns uuid language plpgsql security definer set search_path = public, extensions as $$
declare v_id uuid;
begin
  if char_length(p_clave) < 4 then raise exception 'La clave debe tener al menos 4 caracteres'; end if;
  insert into tierlist(nombre_tierlist, descripcion, clave_eliminacion)
  values (p_nombre, p_descripcion, crypt(p_clave, gen_salt('bf'))) returning id_tierlist into v_id;
  return v_id;
end $$;

create or replace function eliminar_tierlist(p_id uuid, p_clave text)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
begin
  if not exists (select 1 from tierlist where id_tierlist = p_id and clave_eliminacion = crypt(p_clave, clave_eliminacion)) then
    return false;
  end if;
  delete from assets where id_asset in (select id_asset from elementos where id_tierlist = p_id);
  delete from tierlist where id_tierlist = p_id;
  return true;
end $$;
grant execute on function crear_tierlist, eliminar_tierlist to anon, authenticated;

-- Storage para imágenes
insert into storage.buckets (id, name, public) values ('assets', 'assets', true) on conflict do nothing;
create policy "subir imagenes" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'assets');
create policy "ver imagenes" on storage.objects for select using (bucket_id = 'assets');

-- Cinco Tier Lists iniciales
create or replace function _seed(p_nombre text, p_desc text, p_items text[]) returns void
language plpgsql as $$
declare v_id uuid; i int; n text; c text[] := array['S','A','B','C','D'];
        col text[] := array['#ff5a5f','#ff9f43','#ffd93d','#6bcB77','#4d96ff'];
begin
  insert into tierlist(nombre_tierlist, descripcion, clave_eliminacion, destacada)
  values (p_nombre, p_desc, crypt(gen_random_uuid()::text, gen_salt('bf')), true) returning id_tierlist into v_id;
  for i in 1..5 loop
    insert into categorias(id_tierlist, nombre_categoria, color_categoria, orden_categoria) values (v_id, c[i], col[i], i);
  end loop;
  foreach n in array p_items loop
    insert into elementos(id_tierlist, nombre_archivo) values (v_id, n);
  end loop;
end $$;
select _seed('Lenguajes de programación', 'Ordena los lenguajes según tu experiencia.', array['JavaScript','Python','Rust','Go','Java','C#','PHP','Kotlin']);
select _seed('Comidas rápidas', 'Del antojo imperdible al desastre.', array['Pizza','Hamburguesa','Sushi','Empanadas','Tacos','Hot dog','Milanesa','Papas fritas']);
select _seed('Videojuegos', 'Tus favoritos de todos los tiempos.', array['Zelda','Minecraft','Mario Kart','Hollow Knight','Portal 2','Stardew Valley','Celeste','Tetris']);
select _seed('Frutas', 'Una clasificación seria de frutas.', array['Frutilla','Mango','Banana','Durazno','Uva','Sandía','Manzana','Ananá']);
select _seed('Deportes', 'Qué deportes vale más la pena ver.', array['Fútbol','Básquet','Tenis','Rugby','Vóley','Ciclismo','Natación','Hockey']);
drop function _seed;
