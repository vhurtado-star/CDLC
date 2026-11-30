-- =====================================================================
--  CRISTO DE LA CALLE · Base de datos (Supabase / PostgreSQL)
--  Paso 1 de 3: estructura, seguridad y funciones.
--  Cómo usar: Supabase → SQL Editor → New query → pega todo → Run.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Usuarios de la app (las 7 personas con cuenta)
-- ---------------------------------------------------------------------
create table if not exists perfiles (
  id          uuid primary key references auth.users on delete cascade,
  nombre      text not null,
  rol         text not null default 'coordinador' check (rol in ('admin','coordinador')),
  created_at  timestamptz not null default now()
);

-- Cada vez que se crea un usuario en Supabase → Authentication, se crea su perfil.
-- El primer usuario que se cree queda como administrador.
create or replace function crear_perfil() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into perfiles (id, nombre, rol)
  values (
    new.id,
    initcap(split_part(new.email, '@', 1)),
    case when exists (select 1 from perfiles) then 'coordinador' else 'admin' end
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists al_crear_usuario on auth.users;
create trigger al_crear_usuario after insert on auth.users
  for each row execute function crear_perfil();

-- ---------------------------------------------------------------------
-- Configuración general (una sola fila)
-- ---------------------------------------------------------------------
create table if not exists configuracion (
  id                      int primary key default 1 check (id = 1),
  semestre                text,
  semestre_inicio         date,
  saldo_inicial_efectivo  numeric(12,2) not null default 0,
  saldo_inicial_banco     numeric(12,2) not null default 0,
  updated_at              timestamptz not null default now()
);
insert into configuracion (id) values (1) on conflict do nothing;

-- ---------------------------------------------------------------------
-- Dinero
-- ---------------------------------------------------------------------
create table if not exists conceptos (
  id      uuid primary key default gen_random_uuid(),
  nombre  text not null unique,
  orden   int  not null default 0,
  activo  boolean not null default true
);

create table if not exists aportaciones (
  id          uuid primary key default gen_random_uuid(),
  fecha       date not null default current_date,
  nombre      text not null,
  concepto    text not null,
  monto       numeric(12,2) not null check (monto > 0),
  metodo      text not null check (metodo in ('efectivo','banco')),
  nota        text,
  creado_por  text,
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Inventario de la casa y solicitudes de suministro
-- ---------------------------------------------------------------------
create table if not exists inventario (
  id          uuid primary key default gen_random_uuid(),
  nombre      text not null unique,
  unidad      text not null default 'pzas',
  existencia  int  not null default 0 check (existencia >= 0),
  minimo      int  not null default 0 check (minimo >= 0),
  orden       int  not null default 0,
  updated_at  timestamptz not null default now()
);

create table if not exists movimientos_inventario (
  id             uuid primary key default gen_random_uuid(),
  inventario_id  uuid not null references inventario on delete cascade,
  cambio         int  not null,
  existencia     int  not null,
  motivo         text,
  creado_por     text,
  created_at     timestamptz not null default now()
);

create table if not exists solicitudes (
  id             uuid primary key default gen_random_uuid(),
  articulo       text not null,
  inventario_id  uuid references inventario on delete set null,
  cantidad       numeric(12,2),
  motivo         text,
  urgente        boolean not null default false,
  estatus        text not null default 'pendiente'
                 check (estatus in ('pendiente','aprobada','comprada','rechazada')),
  solicitado_por text,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create table if not exists compras (
  id              uuid primary key default gen_random_uuid(),
  fecha           date not null default current_date,
  articulo        text not null,
  detalle         text,
  cantidad        numeric(12,2) not null check (cantidad > 0),
  costo_unitario  numeric(12,2) not null check (costo_unitario >= 0),
  total           numeric(12,2) generated always as (round(cantidad * costo_unitario, 2)) stored,
  metodo          text not null check (metodo in ('efectivo','banco')),
  pagado_por      text,
  nota            text,
  solicitud_id    uuid references solicitudes on delete set null,
  inventario_id   uuid references inventario on delete set null,
  creado_por      text,
  created_at      timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Proyectos y tareas
-- ---------------------------------------------------------------------
create table if not exists proyectos (
  id           uuid primary key default gen_random_uuid(),
  nombre       text not null,
  descripcion  text,
  fecha        date,
  estatus      text not null default 'activo' check (estatus in ('activo','pausado','terminado')),
  creado_por   text,
  created_at   timestamptz not null default now()
);

create table if not exists tareas (
  id            uuid primary key default gen_random_uuid(),
  proyecto_id   uuid not null references proyectos on delete cascade,
  titulo        text not null,
  descripcion   text,
  area          text not null check (area in (
                  'Coordinación general',
                  'Comunicación y convocatoria',
                  'Logística y donaciones',
                  'Equipos y zonas',
                  'Formación y encuentro',
                  'Vida espiritual y comunidad',
                  'Finanzas')),
  responsable   text,
  fecha_limite  date,
  avance        int not null default 0 check (avance between 0 and 100),
  creado_por    text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Voluntarios (apóstoles) y listas de cada sábado
-- ---------------------------------------------------------------------
create table if not exists voluntarios (
  id                   uuid primary key default gen_random_uuid(),
  nombre               text not null,
  sexo                 text check (sexo in ('H','M')),
  telefono             text,
  tiene_coche          boolean not null default false,
  es_guia              boolean not null default false,
  contacto_nombre      text,
  contacto_parentesco  text,
  contacto_telefono    text,
  condiciones_medicas  text,
  notas                text,
  activo               boolean not null default true,
  pendiente_revision   boolean not null default false,
  origen               text not null default 'app',
  created_at           timestamptz not null default now()
);

create table if not exists sabados (
  id          uuid primary key default gen_random_uuid(),
  fecha       date not null unique,
  notas       text,
  created_at  timestamptz not null default now()
);

create table if not exists equipos (
  id         uuid primary key default gen_random_uuid(),
  sabado_id  uuid not null references sabados on delete cascade,
  zona       text not null,
  guia_id    uuid references voluntarios on delete set null,
  orden      int  not null default 0
);

-- Quién vino ese sábado, a qué equipo le tocó y si trajo coche.
create table if not exists asistencias (
  id             uuid primary key default gen_random_uuid(),
  sabado_id      uuid not null references sabados on delete cascade,
  voluntario_id  uuid not null references voluntarios on delete cascade,
  equipo_id      uuid references equipos on delete set null,
  lleva_coche    boolean not null default false,
  unique (sabado_id, voluntario_id)
);

create index if not exists idx_aport_fecha   on aportaciones (fecha);
create index if not exists idx_compras_fecha on compras (fecha);
create index if not exists idx_tareas_proy   on tareas (proyecto_id);
create index if not exists idx_equipos_sab   on equipos (sabado_id);
create index if not exists idx_asist_sab     on asistencias (sabado_id);
create index if not exists idx_asist_vol     on asistencias (voluntario_id);

-- ---------------------------------------------------------------------
-- Seguridad: solo las personas con cuenta pueden ver y modificar datos.
-- ---------------------------------------------------------------------
create or replace function es_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from perfiles where id = auth.uid() and rol = 'admin');
$$;

do $$
declare t text;
begin
  foreach t in array array[
    'conceptos','aportaciones','inventario','movimientos_inventario','solicitudes',
    'compras','proyectos','tareas','voluntarios','sabados','equipos','asistencias'
  ] loop
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists "equipo_completo" on %I', t);
    execute format(
      'create policy "equipo_completo" on %I for all to authenticated using (true) with check (true)', t);
  end loop;
end $$;

alter table perfiles enable row level security;
drop policy if exists "ver_perfiles" on perfiles;
create policy "ver_perfiles" on perfiles for select to authenticated using (true);
drop policy if exists "editar_mi_perfil" on perfiles;
create policy "editar_mi_perfil" on perfiles for update to authenticated
  using (id = auth.uid() or es_admin()) with check (id = auth.uid() or es_admin());

alter table configuracion enable row level security;
drop policy if exists "ver_config" on configuracion;
create policy "ver_config" on configuracion for select to authenticated using (true);
drop policy if exists "editar_config" on configuracion;
create policy "editar_config" on configuracion for update to authenticated
  using (es_admin()) with check (es_admin());

-- Un usuario normal no puede hacerse admin a sí mismo.
create or replace function proteger_rol() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.rol <> old.rol and not es_admin() then
    raise exception 'Solo un administrador puede cambiar roles';
  end if;
  return new;
end $$;
drop trigger if exists proteger_rol on perfiles;
create trigger proteger_rol before update on perfiles
  for each row execute function proteger_rol();

-- ---------------------------------------------------------------------
-- Funciones públicas (las puede usar alguien SIN cuenta)
-- ---------------------------------------------------------------------

-- 1) Formulario de voluntarios: solo puede AGREGAR, nunca ver datos.
create or replace function registrar_voluntario(
  p_nombre text, p_sexo text, p_telefono text, p_tiene_coche boolean,
  p_contacto_nombre text, p_contacto_parentesco text, p_contacto_telefono text,
  p_condiciones_medicas text
) returns void
language plpgsql security definer set search_path = public as $$
begin
  if coalesce(trim(p_nombre), '') = '' or length(p_nombre) > 120 then
    raise exception 'Nombre no válido';
  end if;
  if p_sexo is not null and p_sexo not in ('H','M') then
    raise exception 'Dato no válido';
  end if;
  insert into voluntarios (nombre, sexo, telefono, tiene_coche, contacto_nombre,
    contacto_parentesco, contacto_telefono, condiciones_medicas, pendiente_revision, origen)
  values (trim(p_nombre), p_sexo, left(p_telefono, 30), coalesce(p_tiene_coche, false),
    left(p_contacto_nombre, 120), left(p_contacto_parentesco, 60), left(p_contacto_telefono, 30),
    left(p_condiciones_medicas, 500), true, 'formulario');
end $$;

-- 2) Lista pública del sábado: solo nombres y zonas (sin teléfonos ni datos médicos).
create or replace function lista_publica(p_fecha date)
returns table (equipo_orden int, zona text, guia text, nombre text,
               es_hombre boolean, lleva_coche boolean, es_guia boolean)
language sql stable security definer set search_path = public as $$
  select e.orden, e.zona, g.nombre, v.nombre, v.sexo = 'H', a.lleva_coche, a.voluntario_id = e.guia_id
  from sabados s
  join equipos e      on e.sabado_id = s.id
  left join voluntarios g on g.id = e.guia_id
  left join asistencias a on a.equipo_id = e.id
  left join voluntarios v on v.id = a.voluntario_id
  where s.fecha = p_fecha
  order by e.orden, (a.voluntario_id = e.guia_id) desc nulls last, v.nombre;
$$;

-- 3) "Despertador": una consulta mínima para que Supabase no pause el proyecto.
create or replace function ping() returns int
language sql stable security definer set search_path = public as $$
  select count(*)::int from configuracion;
$$;

-- 4) Borrar datos de prueba (solo admin). Conserva voluntarios, inventario y conceptos.
create or replace function borrar_datos_prueba() returns void
language plpgsql security definer set search_path = public as $$
begin
  if not es_admin() then raise exception 'Solo un administrador puede hacer esto'; end if;
  delete from asistencias where true;
  delete from equipos where true;
  delete from sabados where true;
  delete from tareas where true;
  delete from proyectos where true;
  delete from compras where true;
  delete from solicitudes where true;
  delete from movimientos_inventario where true;
  delete from aportaciones where true;
  update configuracion set semestre = null, semestre_inicio = null,
    saldo_inicial_efectivo = 0, saldo_inicial_banco = 0, updated_at = now();
end $$;

revoke all on function registrar_voluntario(text,text,text,boolean,text,text,text,text) from public;
revoke all on function lista_publica(date) from public;
revoke all on function ping() from public;
revoke all on function borrar_datos_prueba() from public;
grant execute on function registrar_voluntario(text,text,text,boolean,text,text,text,text) to anon, authenticated;
grant execute on function lista_publica(date) to anon, authenticated;
grant execute on function ping() to anon, authenticated;
grant execute on function borrar_datos_prueba() to authenticated;

-- ---------------------------------------------------------------------
-- Tiempo real: los cambios se ven al momento en todos los teléfonos.
-- ---------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array[
    'configuracion','conceptos','aportaciones','inventario','movimientos_inventario',
    'solicitudes','compras','proyectos','tareas','voluntarios','sabados','equipos',
    'asistencias','perfiles'
  ] loop
    begin
      execute format('alter publication supabase_realtime add table %I', t);
    exception when duplicate_object then null;
    end;
  end loop;
end $$;
