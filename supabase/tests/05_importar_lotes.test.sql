-- Pruebas de importación de lotes en bloque.
begin;
create extension if not exists pgtap with schema extensions;
select plan(8);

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
insert into public.manzanas (tenant_id, proyecto_id, codigo)
values (current_setting('t.a')::uuid, '11111111-1111-1111-1111-111111111111', 'A');
insert into public.miembros (tenant_id, usuario_id, rol)
values (current_setting('t.a')::uuid, '00000000-0000-0000-0000-00000000000c', 'vendedor');

select is(
  public.importar_lotes('11111111-1111-1111-1111-111111111111', '[
    {"fila": 2, "codigo": "1", "manzana": "A", "area_m2": 300, "precio_m2": 200},
    {"fila": 3, "codigo": "2", "manzana": "A", "area_m2": 280.5, "precio_m2": 200},
    {"fila": 4, "codigo": "1", "manzana": "B", "area_m2": 300, "precio_m2": 180},
    {"fila": 5, "codigo": "9", "manzana": "", "area_m2": 250, "precio_m2": 150}
  ]'::jsonb),
  4, 'importa 4 lotes');

select is((select count(*)::int from public.manzanas), 2, 'reutiliza la manzana A y crea la B (el lote 1 se repite en otra manzana)');
select is((select count(*)::int from public.lotes where manzana_id is null), 1, 'una fila sin manzana queda sin manzana');

select throws_ok(
  $$ select public.importar_lotes('11111111-1111-1111-1111-111111111111', '[
       {"fila": 2, "codigo": "50", "manzana": "C", "area_m2": 300, "precio_m2": 200},
       {"fila": 3, "codigo": "1", "manzana": "A", "area_m2": 300, "precio_m2": 200}
     ]'::jsonb) $$,
  'P0001', 'Fila 3: el lote "1" ya existe en esa manzana', 'reporta la fila del código repetido');

select is((select count(*)::int from public.lotes), 4, 'todo o nada: la fila buena del archivo fallido no se guardó');
select is((select count(*)::int from public.manzanas where codigo = 'C'), 0, 'tampoco se creó su manzana');

select throws_ok(
  $$ select public.importar_lotes('11111111-1111-1111-1111-111111111111', '[{"fila": 2, "codigo": "7", "area_m2": 0, "precio_m2": 200}]'::jsonb) $$,
  'P0001', 'Fila 2: área, precio o código inválidos', 'valida el área');

select pg_temp.como('00000000-0000-0000-0000-00000000000c');
select throws_ok(
  $$ select public.importar_lotes('11111111-1111-1111-1111-111111111111', '[{"codigo": "8", "area_m2": 100, "precio_m2": 100}]'::jsonb) $$,
  'P0001', 'Solo el dueño o el gerente pueden importar lotes', 'un vendedor no puede importar');

select * from finish();
rollback;
