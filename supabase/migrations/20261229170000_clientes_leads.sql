-- S4-01: clientes, leads (oportunidades), etapas del embudo y notas.

-- ---------------------------------------------------------------------------
-- Teléfono en formato internacional de Ecuador (para WhatsApp y para detectar duplicados).
--   "099 123 4567" → "593991234567" · "+593 99 123 4567" → "593991234567" · "07 257 1234" → "59372571234"
-- ---------------------------------------------------------------------------
create or replace function public.normalizar_telefono_ec(p text)
returns text
language sql immutable set search_path = ''
as $$
  select case
    when d is null or d = '' then null
    when d like '593%' then d
    when d like '0%' then '593' || substr(d, 2)
    else d
  end
  from (select regexp_replace(coalesce(p, ''), '\D', '', 'g') as d) s;
$$;

create type public.origen_lead as enum ('whatsapp', 'facebook', 'instagram', 'web', 'referido', 'visita', 'otro');

-- ---------------------------------------------------------------------------
-- Clientes
-- ---------------------------------------------------------------------------
create table public.clientes (
  id             uuid primary key default gen_random_uuid(),
  tenant_id      uuid not null references public.tenants (id) on delete cascade,
  nombre         text not null check (length(trim(nombre)) > 0),
  telefono       text,
  telefono_e164  text generated always as (public.normalizar_telefono_ec(telefono)) stored,
  email          text check (email is null or email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  cedula         text check (cedula is null or cedula ~ '^[0-9]{10}$'),
  notas          text,
  creado_por     uuid references auth.users (id) on delete set null default auth.uid(),
  creado_en      timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  unique (id, tenant_id)
);

create index clientes_tenant_idx on public.clientes (tenant_id);
create index clientes_telefono_idx on public.clientes (tenant_id, telefono_e164);

create trigger clientes_actualizado_en
  before update on public.clientes
  for each row execute function public.tocar_actualizado_en();

-- ---------------------------------------------------------------------------
-- Etapas del embudo (configurables por empresa)
-- ---------------------------------------------------------------------------
create table public.etapas_embudo (
  id         uuid primary key default gen_random_uuid(),
  tenant_id  uuid not null references public.tenants (id) on delete cascade,
  nombre     text not null check (length(trim(nombre)) > 0),
  orden      integer not null default 0,
  es_ganada  boolean not null default false,
  es_perdida boolean not null default false,
  unique (id, tenant_id),
  unique (tenant_id, nombre),
  check (not (es_ganada and es_perdida))
);

create or replace function public.crear_etapas_por_defecto(p_tenant uuid)
returns void
language sql security definer set search_path = ''
as $$
  insert into public.etapas_embudo (tenant_id, nombre, orden, es_ganada, es_perdida) values
    (p_tenant, 'Nuevo',            1, false, false),
    (p_tenant, 'Contactado',       2, false, false),
    (p_tenant, 'Visita agendada',  3, false, false),
    (p_tenant, 'Negociación',      4, false, false),
    (p_tenant, 'Ganado',           5, true,  false),
    (p_tenant, 'Perdido',          6, false, true)
  on conflict (tenant_id, nombre) do nothing;
$$;
revoke execute on function public.crear_etapas_por_defecto(uuid) from anon, authenticated, public;

create or replace function public.al_crear_tenant()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  perform public.crear_etapas_por_defecto(new.id);
  return new;
end;
$$;

create trigger tenants_etapas_por_defecto
  after insert on public.tenants
  for each row execute function public.al_crear_tenant();

-- Empresas que ya existían.
select public.crear_etapas_por_defecto(id) from public.tenants;

-- ---------------------------------------------------------------------------
-- Leads (una oportunidad de venta de un cliente)
-- ---------------------------------------------------------------------------
-- lotes necesita (id, tenant_id) único para la FK compuesta.
alter table public.lotes add constraint lotes_id_tenant_unico unique (id, tenant_id);

create table public.leads (
  id                  uuid primary key default gen_random_uuid(),
  tenant_id           uuid not null,
  cliente_id          uuid not null,
  etapa_id            uuid not null,
  origen              public.origen_lead not null default 'otro',
  vendedor_id         uuid references auth.users (id) on delete set null,
  proyecto_id         uuid,
  lote_id             uuid,
  presupuesto         numeric(14, 2) check (presupuesto is null or presupuesto >= 0),
  consentimiento_datos boolean not null default false,
  consentimiento_en   timestamptz,
  notas               text,
  creado_en           timestamptz not null default now(),
  actualizado_en      timestamptz not null default now(),
  cerrado_en          timestamptz,
  unique (id, tenant_id),
  foreign key (cliente_id, tenant_id)  references public.clientes (id, tenant_id) on delete cascade,
  foreign key (etapa_id, tenant_id)    references public.etapas_embudo (id, tenant_id),
  foreign key (proyecto_id, tenant_id) references public.proyectos (id, tenant_id) on delete set null (proyecto_id),
  foreign key (lote_id, tenant_id)     references public.lotes (id, tenant_id) on delete set null (lote_id),
  check (not consentimiento_datos or consentimiento_en is not null)
);

create index leads_tenant_idx on public.leads (tenant_id, etapa_id);
create index leads_vendedor_idx on public.leads (vendedor_id);
create index leads_cliente_idx on public.leads (cliente_id);

create or replace function public.preparar_lead()
returns trigger
language plpgsql set search_path = ''
as $$
declare
  v_cerrada boolean;
begin
  if new.consentimiento_datos and new.consentimiento_en is null then
    new.consentimiento_en := now();
  elsif not new.consentimiento_datos then
    new.consentimiento_en := null;
  end if;

  if tg_op = 'INSERT' or new.etapa_id is distinct from old.etapa_id then
    select es_ganada or es_perdida into v_cerrada from public.etapas_embudo where id = new.etapa_id;
    new.cerrado_en := case when v_cerrada then now() else null end;
  end if;

  if tg_op = 'UPDATE' then
    new.actualizado_en := now();
  end if;
  return new;
end;
$$;

create trigger leads_preparar
  before insert or update on public.leads
  for each row execute function public.preparar_lead();

-- ---------------------------------------------------------------------------
-- Notas / actividad de un lead
-- ---------------------------------------------------------------------------
create table public.notas_lead (
  id        uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  lead_id   uuid not null,
  autor_id  uuid references auth.users (id) on delete set null default auth.uid(),
  texto     text not null check (length(trim(texto)) > 0 and length(texto) <= 2000),
  creado_en timestamptz not null default now(),
  foreign key (lead_id, tenant_id) references public.leads (id, tenant_id) on delete cascade
);

create index notas_lead_idx on public.notas_lead (lead_id, creado_en desc);

-- ---------------------------------------------------------------------------
-- RLS
--   Dueño, gerente y cobranza ven todos los leads.
--   El vendedor ve los suyos y los que aún no tienen vendedor (para tomarlos).
-- ---------------------------------------------------------------------------
create or replace function public.ve_todos_los_leads(p_tenant uuid)
returns boolean
language sql stable set search_path = ''
as $$
  select public.tiene_rol(p_tenant, array['dueno', 'gerente', 'cobranza']::public.rol_tenant[]);
$$;

alter table public.clientes      enable row level security;
alter table public.etapas_embudo enable row level security;
alter table public.leads         enable row level security;
alter table public.notas_lead    enable row level security;

create policy etapas_select on public.etapas_embudo
  for select to authenticated using (public.es_miembro(tenant_id));
create policy etapas_write on public.etapas_embudo
  for all to authenticated
  using (public.tiene_rol(tenant_id, array['dueno', 'gerente']::public.rol_tenant[]))
  with check (public.tiene_rol(tenant_id, array['dueno', 'gerente']::public.rol_tenant[]));

create policy leads_select on public.leads
  for select to authenticated
  using (
    public.ve_todos_los_leads(tenant_id)
    or (public.tiene_rol(tenant_id, array['vendedor']::public.rol_tenant[])
        and (vendedor_id = (select auth.uid()) or vendedor_id is null))
  );
create policy leads_insert on public.leads
  for insert to authenticated
  with check (
    public.tiene_rol(tenant_id, array['dueno', 'gerente']::public.rol_tenant[])
    or (public.tiene_rol(tenant_id, array['vendedor']::public.rol_tenant[])
        and (vendedor_id = (select auth.uid()) or vendedor_id is null))
  );
create policy leads_update on public.leads
  for update to authenticated
  using (
    public.tiene_rol(tenant_id, array['dueno', 'gerente']::public.rol_tenant[])
    or (public.tiene_rol(tenant_id, array['vendedor']::public.rol_tenant[])
        and (vendedor_id = (select auth.uid()) or vendedor_id is null))
  )
  with check (
    public.tiene_rol(tenant_id, array['dueno', 'gerente']::public.rol_tenant[])
    or (public.tiene_rol(tenant_id, array['vendedor']::public.rol_tenant[])
        and vendedor_id = (select auth.uid()))
  );
create policy leads_delete on public.leads
  for delete to authenticated
  using (public.tiene_rol(tenant_id, array['dueno', 'gerente']::public.rol_tenant[]));

-- Un cliente se ve si se ven todos los leads, si lo creó uno mismo o si tiene un lead visible.
create policy clientes_select on public.clientes
  for select to authenticated
  using (
    public.ve_todos_los_leads(tenant_id)
    or (public.es_miembro(tenant_id) and creado_por = (select auth.uid()))
    or exists (select 1 from public.leads l where l.cliente_id = clientes.id)
  );
create policy clientes_insert on public.clientes
  for insert to authenticated
  with check (public.tiene_rol(tenant_id, array['dueno', 'gerente', 'vendedor']::public.rol_tenant[]));
create policy clientes_update on public.clientes
  for update to authenticated
  using (
    public.tiene_rol(tenant_id, array['dueno', 'gerente']::public.rol_tenant[])
    or (public.tiene_rol(tenant_id, array['vendedor']::public.rol_tenant[])
        and (creado_por = (select auth.uid()) or exists (select 1 from public.leads l where l.cliente_id = clientes.id)))
  )
  with check (public.tiene_rol(tenant_id, array['dueno', 'gerente', 'vendedor']::public.rol_tenant[]));
create policy clientes_delete on public.clientes
  for delete to authenticated
  using (public.tiene_rol(tenant_id, array['dueno', 'gerente']::public.rol_tenant[]));

create policy notas_select on public.notas_lead
  for select to authenticated
  using (exists (select 1 from public.leads l where l.id = notas_lead.lead_id));
create policy notas_insert on public.notas_lead
  for insert to authenticated
  with check (autor_id = (select auth.uid()) and exists (select 1 from public.leads l where l.id = notas_lead.lead_id));
create policy notas_delete on public.notas_lead
  for delete to authenticated
  using (autor_id = (select auth.uid()) or public.tiene_rol(tenant_id, array['dueno', 'gerente']::public.rol_tenant[]));

-- ---------------------------------------------------------------------------
-- Crear un lead en un paso: reutiliza el cliente si ya existe con el mismo teléfono.
-- ---------------------------------------------------------------------------
create or replace function public.crear_lead(
  p_tenant        uuid,
  p_nombre        text,
  p_telefono      text default null,
  p_email         text default null,
  p_origen        public.origen_lead default 'otro',
  p_proyecto      uuid default null,
  p_presupuesto   numeric default null,
  p_vendedor      uuid default null,
  p_consentimiento boolean default false,
  p_notas         text default null
)
returns uuid
language plpgsql set search_path = ''
as $$
declare
  v_cliente uuid;
  v_etapa   uuid;
  v_lead    uuid;
  v_tel     text := public.normalizar_telefono_ec(p_telefono);
begin
  if v_tel is not null then
    select id into v_cliente from public.clientes
    where tenant_id = p_tenant and telefono_e164 = v_tel
    order by creado_en limit 1;
  end if;

  if v_cliente is null then
    insert into public.clientes (tenant_id, nombre, telefono, email)
    values (p_tenant, trim(p_nombre), nullif(trim(p_telefono), ''), nullif(lower(trim(p_email)), ''))
    returning id into v_cliente;
  end if;

  select id into v_etapa from public.etapas_embudo
  where tenant_id = p_tenant and not es_ganada and not es_perdida
  order by orden limit 1;
  if v_etapa is null then
    raise exception 'La empresa no tiene etapas de embudo configuradas';
  end if;

  insert into public.leads (tenant_id, cliente_id, etapa_id, origen, proyecto_id, presupuesto,
                            vendedor_id, consentimiento_datos, notas)
  values (p_tenant, v_cliente, v_etapa, p_origen, p_proyecto, p_presupuesto,
          p_vendedor, coalesce(p_consentimiento, false), nullif(trim(p_notas), ''))
  returning id into v_lead;

  return v_lead;
end;
$$;

revoke execute on function public.crear_lead(uuid, text, text, text, public.origen_lead, uuid, numeric, uuid, boolean, text) from anon, public;
grant execute on function public.crear_lead(uuid, text, text, text, public.origen_lead, uuid, numeric, uuid, boolean, text) to authenticated;
