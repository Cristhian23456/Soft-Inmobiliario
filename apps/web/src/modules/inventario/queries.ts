import { cache } from "react";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const listarProyectos = cache(async (tenantId: string) => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("proyectos")
    .select("id, nombre, descripcion, area_total_m2, creado_en, lotes (estado)")
    .eq("tenant_id", tenantId)
    .order("creado_en", { ascending: false });
  if (error) throw new Error(error.message);
  return data;
});

export const obtenerProyecto = cache(async (tenantId: string, proyectoId: string) => {
  if (!/^[0-9a-f-]{36}$/i.test(proyectoId)) notFound();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("proyectos")
    .select("id, nombre, descripcion, area_total_m2, creado_en")
    .eq("tenant_id", tenantId)
    .eq("id", proyectoId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) notFound();
  return data;
});
