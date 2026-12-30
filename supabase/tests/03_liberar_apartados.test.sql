-- Pruebas de liberación automática de apartados vencidos.
begin;
create extension if not exists pgtap with schema extensions;
select plan(5);

insert into auth.users (id, email) values ('00000000-0000-0000-0000-00000000000a', 'a@prueba.ec');
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}', true);

set local role authenticated;
select set_config('t.a', public.crear_tenant('Inmobiliaria A')::text, true);
insert into public.proyectos (id, tenant_id, nombre)
values ('11111111-1111-1111-1111-111111111111', current_setting('t.a')::uuid, 'Urb. Los Pinos');
insert into public.lotes (id, tenant_id, proyecto_id, codigo, area_m2, precio_m2) values
  ('22222222-2222-2222-2222-222222222221', current_setting('t.a')::uuid, '11111111-1111-1111-1111-111111111111', 'L-01', 300, 200),
  ('22222222-2222-2222-2222-222222222222', current_setting('t.a')::uuid, '11111111-1111-1111-1111-111111111111', 'L-02', 300, 200);
select public.apartar_lote('22222222-2222-2222-2222-222222222221', 24);
select public.apartar_lote('22222222-2222-2222-2222-222222222222', 24);

select throws_ok($$ select public.liberar_apartados_vencidos() $$, '42501', null,
  'un usuario no puede ejecutar la liberación');

-- Simula que L-01 venció hace un minuto y corre la tarea como lo haría pg_cron.
reset role;
update public.lotes set apartado_hasta = now() - interval '1 minute' where codigo = 'L-01';
select set_config('request.jwt.claims', '', true); -- sin usuario, como pg_cron

select is(public.liberar_apartados_vencidos(), 1, 'libera exactamente un lote vencido');
select is((select estado::text from public.lotes where codigo = 'L-01'), 'disponible', 'el vencido vuelve a disponible');
select is((select estado::text from public.lotes where codigo = 'L-02'), 'apartado', 'el vigente sigue apartado');
select is((select count(*)::int from cron.job where jobname = 'liberar-apartados-vencidos'), 1,
  'la tarea programada existe');

select * from finish();
rollback;
