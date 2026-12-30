-- Pruebas de aislamiento entre empresas (RLS) del núcleo e inventario.
-- Se ejecutan con: pnpm db:test   (supabase test db)
begin;
create extension if not exists pgtap with schema extensions;
select plan(16);

-- Usuarios de prueba: A y B son dueños de empresas distintas; C será vendedor de A.
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'a@prueba.ec'),
  ('00000000-0000-0000-0000-00000000000b', 'b@prueba.ec'),
  ('00000000-0000-0000-0000-00000000000c', 'c@prueba.ec');

-- Actuar como un usuario autenticado.
create function pg_temp.como(p_uid text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_uid, 'role', 'authenticated')::text, true);
  select null::void;
$$;

set local role authenticated;

-- ---------- A crea su empresa, un proyecto y un lote
select pg_temp.como('00000000-0000-0000-0000-00000000000a');
select set_config('t.a', public.crear_tenant('Inmobiliaria A', 'inmobiliaria', '1100000000001')::text, true);

select is(
  (select rol::text from public.miembros where tenant_id = current_setting('t.a')::uuid),
  'dueno', 'crear_tenant deja al creador como dueño');

insert into public.proyectos (id, tenant_id, nombre)
values ('11111111-1111-1111-1111-111111111111', current_setting('t.a')::uuid, 'Urb. Los Pinos');

insert into public.lotes (tenant_id, proyecto_id, codigo, area_m2, precio_m2)
values (current_setting('t.a')::uuid, '11111111-1111-1111-1111-111111111111', 'L-01', 300, 200);

select is((select precio_total from public.lotes where codigo = 'L-01'), 60000.00::numeric,
  'precio_total = área × precio/m²');

select throws_ok(
  $$ update public.lotes set estado = 'apartado', apartado_hasta = null where codigo = 'L-01' $$,
  '23514', null, 'un lote apartado exige fecha de vencimiento');

select throws_ok(
  $$ select public.crear_tenant('RUC malo', 'inmobiliaria', '123') $$,
  '23514', null, 'el RUC debe tener 13 dígitos');

-- A agrega a C como vendedor
insert into public.miembros (tenant_id, usuario_id, rol)
values (current_setting('t.a')::uuid, '00000000-0000-0000-0000-00000000000c', 'vendedor');

-- ---------- B crea su empresa y no ve nada de A
select pg_temp.como('00000000-0000-0000-0000-00000000000b');
select set_config('t.b', public.crear_tenant('Inmobiliaria B')::text, true);

select is((select count(*) from public.tenants), 1::bigint, 'B solo ve su empresa');
select is((select count(*) from public.proyectos), 0::bigint, 'B no ve proyectos de A');
select is((select count(*) from public.lotes), 0::bigint, 'B no ve lotes de A');
select is((select count(*) from public.miembros), 1::bigint, 'B solo ve su propia membresía');

select throws_ok(
  $$ insert into public.lotes (tenant_id, proyecto_id, codigo, area_m2, precio_m2)
     values (current_setting('t.a')::uuid, '11111111-1111-1111-1111-111111111111', 'L-99', 300, 200) $$,
  '42501', null, 'B no puede crear lotes en la empresa de A');

select throws_ok(
  $$ insert into public.lotes (tenant_id, proyecto_id, codigo, area_m2, precio_m2)
     values (current_setting('t.b')::uuid, '11111111-1111-1111-1111-111111111111', 'L-98', 300, 200) $$,
  '23503', null, 'la FK compuesta impide colgar un lote de B en un proyecto de A');

update public.lotes set precio_m2 = 1 where codigo = 'L-01';
select pg_temp.como('00000000-0000-0000-0000-00000000000a');
select is((select precio_m2 from public.lotes where codigo = 'L-01'), 200.00::numeric,
  'B no puede modificar lotes de A (el update afecta 0 filas)');

-- ---------- C (vendedor de A): ve, no crea ni borra
select pg_temp.como('00000000-0000-0000-0000-00000000000c');
select is((select count(*) from public.lotes), 1::bigint, 'el vendedor ve los lotes de su empresa');

select throws_ok(
  $$ insert into public.lotes (tenant_id, proyecto_id, codigo, area_m2, precio_m2)
     values (current_setting('t.a')::uuid, '11111111-1111-1111-1111-111111111111', 'L-02', 300, 200) $$,
  '42501', null, 'el vendedor no puede crear lotes');

delete from public.lotes where codigo = 'L-01';
select is((select count(*) from public.lotes), 1::bigint, 'el vendedor no puede borrar lotes');

select throws_ok(
  $$ insert into public.proyectos (tenant_id, nombre) values (current_setting('t.a')::uuid, 'X') $$,
  '42501', null, 'el vendedor no puede crear proyectos');

-- ---------- Anónimo: no ve nada
reset role;
set local role anon;
select is((select count(*) from public.lotes), 0::bigint, 'un visitante anónimo no ve lotes');

select * from finish();
rollback;
