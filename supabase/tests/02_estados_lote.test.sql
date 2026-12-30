-- Pruebas de transiciones de estado y apartado de lotes.
begin;
create extension if not exists pgtap with schema extensions;
select plan(15);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'a@prueba.ec'),
  ('00000000-0000-0000-0000-00000000000c', 'c@prueba.ec');

create function pg_temp.como(p_uid text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_uid, 'role', 'authenticated')::text, true);
  select null::void;
$$;

set local role authenticated;
select pg_temp.como('00000000-0000-0000-0000-00000000000a');
select set_config('t.a', public.crear_tenant('Inmobiliaria A')::text, true);
insert into public.proyectos (id, tenant_id, nombre)
values ('11111111-1111-1111-1111-111111111111', current_setting('t.a')::uuid, 'Urb. Los Pinos');
insert into public.lotes (id, tenant_id, proyecto_id, codigo, area_m2, precio_m2) values
  ('22222222-2222-2222-2222-222222222221', current_setting('t.a')::uuid, '11111111-1111-1111-1111-111111111111', 'L-01', 300, 200),
  ('22222222-2222-2222-2222-222222222222', current_setting('t.a')::uuid, '11111111-1111-1111-1111-111111111111', 'L-02', 250, 180);
insert into public.miembros (tenant_id, usuario_id, rol)
values (current_setting('t.a')::uuid, '00000000-0000-0000-0000-00000000000c', 'vendedor');

-- ---------- Apartar
select pg_temp.como('00000000-0000-0000-0000-00000000000c');
select public.apartar_lote('22222222-2222-2222-2222-222222222221', 48);

select results_eq(
  $$ select estado::text, apartado_por::text, apartado_hasta between now() + interval '47 hours' and now() + interval '49 hours'
     from public.lotes where codigo = 'L-01' $$,
  $$ values ('apartado', '00000000-0000-0000-0000-00000000000c', true) $$,
  'el vendedor aparta por 48 h y queda registrado quién lo apartó');

select throws_ok(
  $$ select public.apartar_lote('22222222-2222-2222-2222-222222222221') $$,
  'P0001', 'El lote ya no está disponible: otra persona lo apartó o cambió su estado',
  'no se puede apartar un lote ya apartado');

select throws_ok(
  $$ select public.apartar_lote('22222222-2222-2222-2222-222222222222', 0) $$,
  'P0001', null, 'la duración del apartado se valida');

select throws_ok(
  $$ select public.cambiar_estado_lote('22222222-2222-2222-2222-222222222221', 'vendido') $$,
  'P0001', 'No se puede pasar un lote de "apartado" a "vendido"',
  'apartado → vendido no está permitido');

-- ---------- Flujo completo
select public.cambiar_estado_lote('22222222-2222-2222-2222-222222222221', 'reservado');
select results_eq(
  $$ select estado::text, apartado_hasta is null, apartado_por is null from public.lotes where codigo = 'L-01' $$,
  $$ values ('reservado', true, true) $$,
  'al reservar se limpian los datos del apartado');

select lives_ok($$ select public.cambiar_estado_lote('22222222-2222-2222-2222-222222222221', 'negociacion') $$, 'reservado → negociación');
select lives_ok($$ select public.cambiar_estado_lote('22222222-2222-2222-2222-222222222221', 'vendido') $$, 'negociación → vendido');

select throws_ok(
  $$ select public.cambiar_estado_lote('22222222-2222-2222-2222-222222222221', 'disponible') $$,
  'P0001', null, 'el vendedor no puede anular una venta');

select lives_ok($$ select public.cambiar_estado_lote('22222222-2222-2222-2222-222222222221', 'escriturado') $$, 'vendido → escriturado');

select throws_ok(
  $$ select public.cambiar_estado_lote('22222222-2222-2222-2222-222222222221', 'disponible') $$,
  'P0001', null, 'escriturado es un estado final');

-- ---------- Protección de datos
select throws_ok(
  $$ update public.lotes set precio_m2 = 1 where codigo = 'L-02' $$,
  'P0001', 'Solo el dueño o el gerente pueden editar los datos del lote',
  'el vendedor no puede cambiar el precio');

select pg_temp.como('00000000-0000-0000-0000-00000000000a');
select lives_ok($$ update public.lotes set precio_m2 = 190 where codigo = 'L-02' $$, 'el dueño sí puede cambiar el precio');

-- ---------- Anular venta (solo admin)
select public.cambiar_estado_lote('22222222-2222-2222-2222-222222222222', 'reservado');
select public.cambiar_estado_lote('22222222-2222-2222-2222-222222222222', 'vendido');
select lives_ok($$ select public.cambiar_estado_lote('22222222-2222-2222-2222-222222222222', 'disponible') $$,
  'el dueño puede anular una venta');

-- ---------- Apartado vencido se puede volver a apartar
select public.apartar_lote('22222222-2222-2222-2222-222222222222', 1);
reset role;
update public.lotes set apartado_hasta = now() - interval '1 minute' where codigo = 'L-02';
set local role authenticated;
select pg_temp.como('00000000-0000-0000-0000-00000000000c');
select lives_ok($$ select public.apartar_lote('22222222-2222-2222-2222-222222222222', 24) $$,
  'un apartado vencido cuenta como disponible');
select is((select apartado_por::text from public.lotes where codigo = 'L-02'),
  '00000000-0000-0000-0000-00000000000c', 'el nuevo apartado es del vendedor');

select * from finish();
rollback;
