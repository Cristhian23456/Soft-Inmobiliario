-- S3-03: equipo de la empresa e invitaciones con rol.

-- ---------------------------------------------------------------------------
-- 1. Permisos finos sobre miembros: solo un dueño asigna, cambia o quita el rol "dueño".
-- ---------------------------------------------------------------------------
drop policy miembros_write on public.miembros;

create policy miembros_insert on public.miembros
  for insert to authenticated
  with check (
    public.tiene_rol(tenant_id, array['dueno', 'gerente']::public.rol_tenant[])
    and (rol <> 'dueno' or public.tiene_rol(tenant_id, array['dueno']::public.rol_tenant[]))
  );

create policy miembros_update on public.miembros
  for update to authenticated
  using (
    public.tiene_rol(tenant_id, array['dueno', 'gerente']::public.rol_tenant[])
    and (rol <> 'dueno' or public.tiene_rol(tenant_id, array['dueno']::public.rol_tenant[]))
  )
  with check (
    public.tiene_rol(tenant_id, array['dueno', 'gerente']::public.rol_tenant[])
    and (rol <> 'dueno' or public.tiene_rol(tenant_id, array['dueno']::public.rol_tenant[]))
  );

-- Además de dueño/gerente, cada persona puede salir de una empresa (borrar su propia membresía).
create policy miembros_delete on public.miembros
  for delete to authenticated
  using (
    usuario_id = (select auth.uid())
    or (
      public.tiene_rol(tenant_id, array['dueno', 'gerente']::public.rol_tenant[])
      and (rol <> 'dueno' or public.tiene_rol(tenant_id, array['dueno']::public.rol_tenant[]))
    )
  );

-- Una empresa nunca se queda sin dueño (salvo que se esté borrando la empresa completa).
create or replace function public.proteger_ultimo_dueno()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  if old.rol = 'dueno'
     and (tg_op = 'DELETE' or new.rol <> 'dueno')
     and exists (select 1 from public.tenants t where t.id = old.tenant_id)
     and not exists (
       select 1 from public.miembros m
       where m.tenant_id = old.tenant_id and m.rol = 'dueno' and m.usuario_id <> old.usuario_id
     ) then
    raise exception 'La empresa debe tener al menos un dueño';
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end;
$$;

create trigger miembros_proteger_ultimo_dueno
  before update or delete on public.miembros
  for each row execute function public.proteger_ultimo_dueno();

-- ---------------------------------------------------------------------------
-- 2. Invitaciones
-- ---------------------------------------------------------------------------
create table public.invitaciones (
  id           uuid primary key default gen_random_uuid(),
  tenant_id    uuid not null references public.tenants (id) on delete cascade,
  email        text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  rol          public.rol_tenant not null,
  token        uuid not null unique default gen_random_uuid(),
  creada_por   uuid references auth.users (id) on delete set null default auth.uid(),
  creado_en    timestamptz not null default now(),
  expira_en    timestamptz not null default now() + interval '7 days',
  aceptada_en  timestamptz,
  aceptada_por uuid references auth.users (id) on delete set null
);

-- Una sola invitación pendiente por correo en cada empresa.
create unique index invitaciones_pendiente_unica
  on public.invitaciones (tenant_id, lower(email)) where aceptada_en is null;
create index invitaciones_tenant_idx on public.invitaciones (tenant_id);

alter table public.invitaciones enable row level security;

create policy invitaciones_select on public.invitaciones
  for select to authenticated
  using (public.tiene_rol(tenant_id, array['dueno', 'gerente']::public.rol_tenant[]));

create policy invitaciones_insert on public.invitaciones
  for insert to authenticated
  with check (
    public.tiene_rol(tenant_id, array['dueno', 'gerente']::public.rol_tenant[])
    and (rol <> 'dueno' or public.tiene_rol(tenant_id, array['dueno']::public.rol_tenant[]))
    and aceptada_en is null
  );

create policy invitaciones_delete on public.invitaciones
  for delete to authenticated
  using (public.tiene_rol(tenant_id, array['dueno', 'gerente']::public.rol_tenant[]));

-- Datos públicos mínimos de una invitación (para la página /invitacion/[token], incluso sin sesión).
create or replace function public.ver_invitacion(p_token uuid)
returns table (empresa text, rol public.rol_tenant, email text, estado text)
language sql stable security definer set search_path = ''
as $$
  select t.nombre, i.rol, i.email,
         case
           when i.aceptada_en is not null then 'aceptada'
           when i.expira_en < now() then 'vencida'
           else 'vigente'
         end
  from public.invitaciones i
  join public.tenants t on t.id = i.tenant_id
  where i.token = p_token;
$$;

-- El usuario con sesión acepta la invitación hecha a su correo y queda como miembro.
create or replace function public.aceptar_invitacion(p_token uuid)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid   uuid := (select auth.uid());
  v_email text := lower((select auth.jwt()) ->> 'email');
  v_inv   public.invitaciones;
begin
  if v_uid is null then
    raise exception 'Inicia sesión para aceptar la invitación';
  end if;

  select * into v_inv from public.invitaciones where token = p_token for update;

  if v_inv.id is null then
    raise exception 'La invitación no existe';
  elsif v_inv.aceptada_en is not null then
    raise exception 'Esta invitación ya fue usada';
  elsif v_inv.expira_en < now() then
    raise exception 'La invitación venció; pide una nueva';
  elsif lower(v_inv.email) <> coalesce(v_email, '') then
    raise exception 'Esta invitación es para %; entra con ese correo', v_inv.email;
  end if;

  -- Si ya era miembro, conserva su rol actual.
  insert into public.miembros (tenant_id, usuario_id, rol)
  values (v_inv.tenant_id, v_uid, v_inv.rol)
  on conflict (tenant_id, usuario_id) do nothing;

  update public.invitaciones
  set aceptada_en = now(), aceptada_por = v_uid
  where id = v_inv.id;

  return v_inv.tenant_id;
end;
$$;

-- Miembros con su correo y nombre (están en auth.users, que la API no expone).
create or replace function public.listar_miembros(p_tenant uuid)
returns table (usuario_id uuid, email text, nombre text, rol public.rol_tenant, desde timestamptz)
language sql stable security definer set search_path = ''
as $$
  select m.usuario_id, u.email::text, coalesce(u.raw_user_meta_data ->> 'nombre', ''), m.rol, m.creado_en
  from public.miembros m
  join auth.users u on u.id = m.usuario_id
  where m.tenant_id = p_tenant
    and public.es_miembro(p_tenant)
  order by m.creado_en;
$$;

revoke execute on function public.aceptar_invitacion(uuid) from anon, public;
revoke execute on function public.listar_miembros(uuid) from anon, public;
grant execute on function public.ver_invitacion(uuid) to anon, authenticated;
grant execute on function public.aceptar_invitacion(uuid) to authenticated;
grant execute on function public.listar_miembros(uuid) to authenticated;
