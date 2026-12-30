-- S1-03: el onboarding guarda el RUC al crear la empresa.
-- RUC ecuatoriano: 13 dígitos (o vacío).

alter table public.tenants
  add constraint tenants_ruc_formato check (ruc is null or ruc ~ '^[0-9]{13}$');

-- Se reemplaza la función (cambia su firma: se elimina la anterior para evitar dos versiones).
drop function if exists public.crear_tenant(text, public.tenant_tipo);

create or replace function public.crear_tenant(
  p_nombre text,
  p_tipo   public.tenant_tipo default 'inmobiliaria',
  p_ruc    text default null
)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_id uuid;
begin
  if (select auth.uid()) is null then
    raise exception 'Se requiere un usuario autenticado';
  end if;

  insert into public.tenants (nombre, tipo, ruc)
  values (trim(p_nombre), p_tipo, nullif(trim(p_ruc), ''))
  returning id into v_id;

  insert into public.miembros (tenant_id, usuario_id, rol)
  values (v_id, (select auth.uid()), 'dueno');

  return v_id;
end;
$$;

revoke execute on function public.crear_tenant(text, public.tenant_tipo, text) from anon, public;
grant execute on function public.crear_tenant(text, public.tenant_tipo, text) to authenticated;
