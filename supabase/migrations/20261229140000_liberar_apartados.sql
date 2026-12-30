-- S3-02: los apartados vencidos vuelven a "disponible" automáticamente cada hora (pg_cron).

create or replace function public.liberar_apartados_vencidos()
returns integer
language plpgsql security definer set search_path = ''
as $$
declare
  v_liberados integer;
begin
  update public.lotes
  set estado = 'disponible'
  where estado = 'apartado' and apartado_hasta < now();
  get diagnostics v_liberados = row_count;
  return v_liberados;
end;
$$;

-- Solo la tarea programada (rol postgres) la ejecuta; no se expone por la API.
revoke execute on function public.liberar_apartados_vencidos() from anon, authenticated, public;

create extension if not exists pg_cron;

-- Minuto 5 de cada hora. cron.schedule con nombre reemplaza la tarea si ya existía.
select cron.schedule(
  'liberar-apartados-vencidos',
  '5 * * * *',
  $$ select public.liberar_apartados_vencidos() $$
);
