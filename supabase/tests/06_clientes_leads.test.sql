-- Pruebas de clientes, leads, embudo y visibilidad por vendedor.
begin;
create extension if not exists pgtap with schema extensions;
select plan(17);

select is(public.normalizar_telefono_ec('099 123 4567'), '593991234567', 'celular con 0 inicial');
select is(public.normalizar_telefono_ec('+593 99-123-4567'), '593991234567', 'celular con +593');
select is(public.normalizar_telefono_ec('  '), null, 'vacío es null');

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'a@prueba.ec'),
  ('00000000-0000-0000-0000-00000000000b', 'b@prueba.ec'),
  ('00000000-0000-0000-0000-00000000000c', 'c@prueba.ec'),
  ('00000000-0000-0000-0000-00000000000d', 'd@prueba.ec'),
  ('00000000-0000-0000-0000-00000000000e', 'e@prueba.ec');

create function pg_temp.como(p_uid text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_uid, 'role', 'authenticated')::text, true);
  select null::void;
$$;

set local role authenticated;
select pg_temp.como('00000000-0000-0000-0000-00000000000a');
select set_config('t.a', public.crear_tenant('Inmobiliaria A')::text, true);
insert into public.miembros (tenant_id, usuario_id, rol) values
  (current_setting('t.a')::uuid, '00000000-0000-0000-0000-00000000000c', 'vendedor'),
  (current_setting('t.a')::uuid, '00000000-0000-0000-0000-00000000000d', 'vendedor'),
  (current_setting('t.a')::uuid, '00000000-0000-0000-0000-00000000000e', 'cobranza');

select is((select count(*)::int from public.etapas_embudo), 6, 'cada empresa nueva recibe 6 etapas');

-- ---------- Dueño crea un lead sin vendedor y otro asignado a C
select set_config('t.l1', public.crear_lead(current_setting('t.a')::uuid, 'Juan Pérez', '0991234567',
  p_origen => 'whatsapp', p_consentimiento => true)::text, true);
select set_config('t.l2', public.crear_lead(current_setting('t.a')::uuid, 'Juan P.', '+593 99 123 4567',
  p_vendedor => '00000000-0000-0000-0000-00000000000c')::text, true);

select is((select count(*)::int from public.clientes), 1, 'el mismo teléfono reutiliza el cliente');
select results_eq(
  $$ select e.nombre, l.consentimiento_en is not null from public.leads l join public.etapas_embudo e on e.id = l.etapa_id
     where l.id = current_setting('t.l1')::uuid $$,
  $$ values ('Nuevo', true) $$,
  'el lead entra en la primera etapa y registra la fecha del consentimiento');

-- ---------- Vendedor C
select pg_temp.como('00000000-0000-0000-0000-00000000000c');
select is((select count(*)::int from public.leads), 2, 'C ve su lead y el que no tiene vendedor');
select throws_ok(
  $$ select public.crear_lead(current_setting('t.a')::uuid, 'María', p_vendedor => '00000000-0000-0000-0000-00000000000d') $$,
  '42501', null, 'un vendedor no puede asignar leads a otro vendedor');
select set_config('t.l3', public.crear_lead(current_setting('t.a')::uuid, 'María López', '0987654321',
  p_vendedor => '00000000-0000-0000-0000-00000000000c')::text, true);
insert into public.notas_lead (tenant_id, lead_id, texto)
values (current_setting('t.a')::uuid, current_setting('t.l3')::uuid, 'Llamó, quiere visitar el sábado');
select is((select count(*)::int from public.notas_lead), 1, 'C agrega notas a su lead');

-- ---------- Vendedor D
select pg_temp.como('00000000-0000-0000-0000-00000000000d');
select is((select count(*)::int from public.leads), 1, 'D solo ve el lead sin vendedor');
select is((select count(*)::int from public.notas_lead), 0, 'D no ve notas de leads ajenos');
select throws_ok(
  $$ insert into public.notas_lead (tenant_id, lead_id, texto)
     values (current_setting('t.a')::uuid, current_setting('t.l3')::uuid, 'intrusión') $$,
  '42501', null, 'D no puede escribir notas en leads de C');
update public.leads set vendedor_id = '00000000-0000-0000-0000-00000000000d' where id = current_setting('t.l1')::uuid;
select is((select vendedor_id::text from public.leads where id = current_setting('t.l1')::uuid),
  '00000000-0000-0000-0000-00000000000d', 'D puede tomar el lead sin vendedor');

-- ---------- Cobranza y dueño
select pg_temp.como('00000000-0000-0000-0000-00000000000e');
select is((select count(*)::int from public.leads), 3, 'cobranza ve todos los leads');

select pg_temp.como('00000000-0000-0000-0000-00000000000a');
update public.leads set etapa_id = (select id from public.etapas_embudo where nombre = 'Ganado')
where id = current_setting('t.l3')::uuid;
select isnt((select cerrado_en from public.leads where id = current_setting('t.l3')::uuid), null,
  'pasar a Ganado cierra el lead');
update public.leads set etapa_id = (select id from public.etapas_embudo where nombre = 'Contactado')
where id = current_setting('t.l3')::uuid;
select is((select cerrado_en from public.leads where id = current_setting('t.l3')::uuid), null,
  'volver a una etapa abierta lo reabre');

-- ---------- Otra empresa
select pg_temp.como('00000000-0000-0000-0000-00000000000b');
select public.crear_tenant('Inmobiliaria B');
select is((select count(*)::int from public.leads) + (select count(*)::int from public.clientes), 0,
  'otra empresa no ve leads ni clientes de A');

select * from finish();
rollback;
