-- Pruebas de equipo: invitaciones, roles y protección del último dueño.
begin;
create extension if not exists pgtap with schema extensions;
select plan(15);

insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-00000000000a', 'a@prueba.ec', '{"nombre":"Ana Dueña"}'),
  ('00000000-0000-0000-0000-00000000000b', 'b@prueba.ec', '{}'),
  ('00000000-0000-0000-0000-00000000000e', 'e@prueba.ec', '{"nombre":"Eva Vendedora"}'),
  ('00000000-0000-0000-0000-00000000000f', 'g@prueba.ec', '{"nombre":"Gabo Gerente"}');

create function pg_temp.como(p_uid text, p_email text) returns void language sql as $$
  select set_config('request.jwt.claims',
    json_build_object('sub', p_uid, 'email', p_email, 'role', 'authenticated')::text, true);
  select null::void;
$$;

set local role authenticated;
select pg_temp.como('00000000-0000-0000-0000-00000000000a', 'a@prueba.ec');
select set_config('t.a', public.crear_tenant('Inmobiliaria A')::text, true);
insert into public.miembros (tenant_id, usuario_id, rol)
values (current_setting('t.a')::uuid, '00000000-0000-0000-0000-00000000000f', 'gerente');

-- ---------- Invitar
insert into public.invitaciones (id, tenant_id, email, rol)
values ('33333333-3333-3333-3333-333333333331', current_setting('t.a')::uuid, 'E@prueba.ec', 'vendedor');
select set_config('t.token', (select token::text from public.invitaciones where id = '33333333-3333-3333-3333-333333333331'), true);

select throws_ok(
  $$ insert into public.invitaciones (tenant_id, email, rol) values (current_setting('t.a')::uuid, 'e@PRUEBA.ec', 'cobranza') $$,
  '23505', null, 'no se puede tener dos invitaciones pendientes al mismo correo');

select pg_temp.como('00000000-0000-0000-0000-00000000000f', 'g@prueba.ec');
select throws_ok(
  $$ insert into public.invitaciones (tenant_id, email, rol) values (current_setting('t.a')::uuid, 'x@prueba.ec', 'dueno') $$,
  '42501', null, 'un gerente no puede invitar a un dueño');

-- ---------- Ver (sin sesión)
reset role;
set local role anon;
select results_eq(
  $$ select empresa, rol::text, estado from public.ver_invitacion(current_setting('t.token')::uuid) $$,
  $$ values ('Inmobiliaria A', 'vendedor', 'vigente') $$,
  'cualquiera con el enlace ve a qué empresa y con qué rol lo invitan');
select is((select count(*) from public.invitaciones), 0::bigint, 'un anónimo no puede listar invitaciones');

-- ---------- Aceptar
reset role;
set local role authenticated;
select pg_temp.como('00000000-0000-0000-0000-00000000000b', 'b@prueba.ec');
select throws_like(
  $$ select public.aceptar_invitacion(current_setting('t.token')::uuid) $$,
  'Esta invitación es para%', 'otro usuario no puede usar la invitación');

select pg_temp.como('00000000-0000-0000-0000-00000000000e', 'e@prueba.ec');
select is(public.aceptar_invitacion(current_setting('t.token')::uuid)::text, current_setting('t.a'),
  'la invitada acepta y recibe el id de la empresa');
select is((select rol::text from public.miembros where usuario_id = '00000000-0000-0000-0000-00000000000e'),
  'vendedor', 'queda como vendedora');
select throws_like(
  $$ select public.aceptar_invitacion(current_setting('t.token')::uuid) $$,
  'Esta invitación ya fue usada', 'el enlace no se puede reutilizar');

select results_eq(
  $$ select email, nombre from public.listar_miembros(current_setting('t.a')::uuid) order by email $$,
  $$ values ('a@prueba.ec', 'Ana Dueña'), ('e@prueba.ec', 'Eva Vendedora'), ('g@prueba.ec', 'Gabo Gerente') $$,
  'los miembros ven a su equipo con correo y nombre');

select pg_temp.como('00000000-0000-0000-0000-00000000000b', 'b@prueba.ec');
select is((select count(*) from public.listar_miembros(current_setting('t.a')::uuid)), 0::bigint,
  'alguien de fuera no ve el equipo');

-- ---------- Roles
select pg_temp.como('00000000-0000-0000-0000-00000000000f', 'g@prueba.ec');
update public.miembros set rol = 'vendedor' where usuario_id = '00000000-0000-0000-0000-00000000000a';
update public.miembros set rol = 'cobranza' where usuario_id = '00000000-0000-0000-0000-00000000000e';
select results_eq(
  $$ select rol::text from public.miembros where tenant_id = current_setting('t.a')::uuid order by usuario_id $$,
  $$ values ('dueno'), ('cobranza'), ('gerente') $$,
  'el gerente cambia roles, pero no puede tocar al dueño');

-- ---------- Último dueño
select pg_temp.como('00000000-0000-0000-0000-00000000000a', 'a@prueba.ec');
select throws_ok(
  $$ delete from public.miembros where usuario_id = '00000000-0000-0000-0000-00000000000a' $$,
  'P0001', 'La empresa debe tener al menos un dueño', 'el único dueño no puede salir');
select throws_ok(
  $$ update public.miembros set rol = 'gerente' where usuario_id = '00000000-0000-0000-0000-00000000000a' $$,
  'P0001', 'La empresa debe tener al menos un dueño', 'el único dueño no puede quitarse el rol');

update public.miembros set rol = 'dueno' where usuario_id = '00000000-0000-0000-0000-00000000000f';
select lives_ok(
  $$ delete from public.miembros where usuario_id = '00000000-0000-0000-0000-00000000000a' $$,
  'con otro dueño, el primero ya puede salir');

-- ---------- Invitación vencida
select pg_temp.como('00000000-0000-0000-0000-00000000000f', 'g@prueba.ec');
insert into public.invitaciones (tenant_id, email, rol, token, expira_en)
values (current_setting('t.a')::uuid, 'b@prueba.ec', 'vendedor', '44444444-4444-4444-4444-444444444444', now() - interval '1 day');
select pg_temp.como('00000000-0000-0000-0000-00000000000b', 'b@prueba.ec');
select throws_like(
  $$ select public.aceptar_invitacion('44444444-4444-4444-4444-444444444444') $$,
  'La invitación venció%', 'una invitación vencida no sirve');

select * from finish();
rollback;
