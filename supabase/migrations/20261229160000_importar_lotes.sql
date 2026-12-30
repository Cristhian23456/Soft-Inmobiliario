-- S3-04: importar lotes en bloque (todo o nada). Crea las manzanas que falten.
-- Se ejecuta con los permisos del usuario: RLS sigue aplicando.

-- La numeración de lotes suele reiniciar en cada manzana (Mz A lote 1, Mz B lote 1):
-- el código es único por manzana, no por proyecto. "nulls not distinct" trata "sin manzana"
-- como un grupo más (no se permiten dos lotes "5" sin manzana en el mismo proyecto).
alter table public.lotes drop constraint lotes_proyecto_id_codigo_key;
alter table public.lotes
  add constraint lotes_codigo_unico unique nulls not distinct (proyecto_id, manzana_id, codigo);

create or replace function public.importar_lotes(p_proyecto uuid, p_filas jsonb)
returns integer
language plpgsql set search_path = ''
as $$
declare
  v_tenant  uuid;
  v_fila    jsonb;
  v_numero  integer;
  v_total   integer := 0;
  v_mz      text;
  v_mz_id   uuid;
  v_codigo  text;
begin
  select tenant_id into v_tenant from public.proyectos where id = p_proyecto;
  if v_tenant is null then
    raise exception 'Proyecto no encontrado o no tienes acceso';
  end if;
  if not public.tiene_rol(v_tenant, array['dueno', 'gerente']::public.rol_tenant[]) then
    raise exception 'Solo el dueño o el gerente pueden importar lotes';
  end if;
  if jsonb_typeof(p_filas) is distinct from 'array' or jsonb_array_length(p_filas) = 0 then
    raise exception 'No hay filas para importar';
  end if;
  if jsonb_array_length(p_filas) > 2000 then
    raise exception 'Máximo 2000 lotes por archivo';
  end if;

  for v_fila in select value from jsonb_array_elements(p_filas) loop
    v_total := v_total + 1;
    v_numero := coalesce((v_fila ->> 'fila')::integer, v_total);
    v_codigo := trim(v_fila ->> 'codigo');
    begin
      v_mz := nullif(trim(coalesce(v_fila ->> 'manzana', '')), '');
      v_mz_id := null;
      if v_mz is not null then
        insert into public.manzanas (tenant_id, proyecto_id, codigo)
        values (v_tenant, p_proyecto, v_mz)
        on conflict (proyecto_id, codigo) do nothing;
        select id into v_mz_id from public.manzanas where proyecto_id = p_proyecto and codigo = v_mz;
      end if;

      insert into public.lotes (tenant_id, proyecto_id, manzana_id, codigo, area_m2, precio_m2)
      values (v_tenant, p_proyecto, v_mz_id, v_codigo,
              (v_fila ->> 'area_m2')::numeric, (v_fila ->> 'precio_m2')::numeric);
    exception
      when unique_violation then
        raise exception 'Fila %: el lote "%" ya existe en esa manzana', v_numero, v_codigo;
      when check_violation or not_null_violation then
        raise exception 'Fila %: área, precio o código inválidos', v_numero;
      when invalid_text_representation or numeric_value_out_of_range then
        raise exception 'Fila %: número inválido', v_numero;
    end;
  end loop;

  return v_total;
end;
$$;

revoke execute on function public.importar_lotes(uuid, jsonb) from anon, public;
grant execute on function public.importar_lotes(uuid, jsonb) to authenticated;
