-- S3-01: transiciones válidas del estado de un lote y apartado seguro ante concurrencia.
--
--   disponible  → apartado, reservado
--   apartado    → disponible, reservado
--   reservado   → disponible, negociacion, vendido
--   negociacion → disponible, reservado, vendido
--   vendido     → escriturado  (y → disponible solo dueño/gerente: anular venta)
--   escriturado → (final)

alter table public.lotes
  add column apartado_por uuid references auth.users (id) on delete set null,
  add column estado_cambiado_en timestamptz not null default now();

create or replace function public.transicion_lote_valida(
  p_desde public.lote_estado,
  p_hacia public.lote_estado,
  p_es_admin boolean
) returns boolean
language sql immutable set search_path = ''
as $$
  select case p_desde
    when 'disponible'  then p_hacia in ('apartado', 'reservado')
    when 'apartado'    then p_hacia in ('disponible', 'reservado')
    when 'reservado'   then p_hacia in ('disponible', 'negociacion', 'vendido')
    when 'negociacion' then p_hacia in ('disponible', 'reservado', 'vendido')
    when 'vendido'     then p_hacia = 'escriturado' or (p_hacia = 'disponible' and p_es_admin)
    else false
  end;
$$;

-- Trigger: valida cada cambio de estado y protege los datos del lote.
create or replace function public.validar_cambio_lote()
returns trigger
language plpgsql set search_path = ''
as $$
declare
  v_uid   uuid := (select auth.uid());
  v_admin boolean;
begin
  -- Sin usuario (tareas programadas, migraciones): solo se aplican las reglas de estado.
  v_admin := v_uid is null or public.tiene_rol(old.tenant_id, array['dueno', 'gerente']::public.rol_tenant[]);

  if new.tenant_id <> old.tenant_id or new.proyecto_id <> old.proyecto_id then
    raise exception 'Un lote no puede cambiar de empresa ni de proyecto';
  end if;

  if not v_admin and (
       new.codigo is distinct from old.codigo
    or new.area_m2 is distinct from old.area_m2
    or new.precio_m2 is distinct from old.precio_m2
    or new.manzana_id is distinct from old.manzana_id
    or extensions.st_asbinary(new.poligono) is distinct from extensions.st_asbinary(old.poligono)
    or new.campos_extra is distinct from old.campos_extra) then
    raise exception 'Solo el dueño o el gerente pueden editar los datos del lote';
  end if;

  if new.estado is distinct from old.estado then
    if not public.transicion_lote_valida(old.estado, new.estado, v_admin) then
      raise exception 'No se puede pasar un lote de "%" a "%"', old.estado, new.estado;
    end if;
    new.estado_cambiado_en := now();
  end if;

  if new.estado <> 'apartado' then
    new.apartado_hasta := null;
    new.apartado_por := null;
  elsif new.apartado_por is null then
    new.apartado_por := v_uid;
  end if;

  return new;
end;
$$;

create trigger lotes_validar_cambio
  before update on public.lotes
  for each row execute function public.validar_cambio_lote();

-- Apartar: solo si está disponible (o su apartado ya venció). El WHERE con el estado evita que dos
-- vendedores aparten el mismo lote a la vez: el segundo encuentra 0 filas.
create or replace function public.apartar_lote(p_lote uuid, p_horas integer default 72)
returns public.lotes
language plpgsql set search_path = ''
as $$
declare
  v_lote public.lotes;
begin
  if p_horas is null or p_horas < 1 or p_horas > 720 then
    raise exception 'El apartado debe durar entre 1 hora y 30 días';
  end if;

  -- Un apartado vencido cuenta como disponible.
  update public.lotes set estado = 'disponible'
  where id = p_lote and estado = 'apartado' and apartado_hasta < now();

  update public.lotes
  set estado = 'apartado',
      apartado_hasta = now() + make_interval(hours => p_horas),
      apartado_por = (select auth.uid())
  where id = p_lote and estado = 'disponible'
  returning * into v_lote;

  if v_lote.id is null then
    raise exception 'El lote ya no está disponible: otra persona lo apartó o cambió su estado';
  end if;
  return v_lote;
end;
$$;

-- Cualquier otro cambio de estado (el trigger valida si está permitido).
create or replace function public.cambiar_estado_lote(p_lote uuid, p_estado public.lote_estado)
returns public.lotes
language plpgsql set search_path = ''
as $$
declare
  v_lote public.lotes;
begin
  if p_estado = 'apartado' then
    raise exception 'Para apartar usa apartar_lote()';
  end if;

  update public.lotes set estado = p_estado where id = p_lote returning * into v_lote;

  if v_lote.id is null then
    raise exception 'Lote no encontrado o no tienes permiso para cambiarlo';
  end if;
  return v_lote;
end;
$$;

revoke execute on function public.apartar_lote(uuid, integer) from anon, public;
revoke execute on function public.cambiar_estado_lote(uuid, public.lote_estado) from anon, public;
grant execute on function public.apartar_lote(uuid, integer) to authenticated;
grant execute on function public.cambiar_estado_lote(uuid, public.lote_estado) to authenticated;
