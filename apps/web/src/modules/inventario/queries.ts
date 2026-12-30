import { cache } from "react";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { compararCodigos, type EstadoLote } from "./types";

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

export const listarManzanas = cache(async (tenantId: string, proyectoId: string) => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("manzanas")
    .select("id, codigo, lotes (count)")
    .eq("tenant_id", tenantId)
    .eq("proyecto_id", proyectoId)
    .order("codigo");
  if (error) throw new Error(error.message);
  return data.map((m) => ({ id: m.id, codigo: m.codigo, lotes: m.lotes[0]?.count ?? 0 }));
});

export type FilaLote = {
  id: string;
  codigo: string;
  area_m2: number;
  precio_m2: number;
  precio_total: number | null;
  estado: EstadoLote;
  apartado_hasta: string | null;
  manzana: { id: string; codigo: string } | null;
  proyecto: { id: string; nombre: string };
};

/** Lotes de la empresa (o de un proyecto), ordenados por manzana y código. */
export const listarLotes = cache(async (tenantId: string, proyectoId?: string): Promise<FilaLote[]> => {
  const supabase = await createClient();
  let consulta = supabase
    .from("lotes")
    .select(
      "id, codigo, area_m2, precio_m2, precio_total, estado, apartado_hasta, manzanas (id, codigo), proyectos (id, nombre)",
    )
    .eq("tenant_id", tenantId);
  if (proyectoId) consulta = consulta.eq("proyecto_id", proyectoId);
  const { data, error } = await consulta;
  if (error) throw new Error(error.message);

  return data
    .map(({ manzanas, proyectos, ...l }) => ({ ...l, manzana: manzanas, proyecto: proyectos! }))
    .sort(
      (a, b) =>
        a.proyecto.nombre.localeCompare(b.proyecto.nombre) ||
        compararCodigos(a.manzana?.codigo ?? "", b.manzana?.codigo ?? "") ||
        compararCodigos(a.codigo, b.codigo),
    );
});

export const obtenerLote = cache(async (tenantId: string, proyectoId: string, loteId: string) => {
  if (!/^[0-9a-f-]{36}$/i.test(loteId)) notFound();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("lotes")
    .select(
      "id, codigo, area_m2, precio_m2, precio_total, estado, apartado_hasta, estado_cambiado_en, actualizado_en, manzana_id, manzanas (id, codigo), proyectos (id, nombre)",
    )
    .eq("tenant_id", tenantId)
    .eq("proyecto_id", proyectoId)
    .eq("id", loteId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) notFound();
  const { manzanas, proyectos, ...lote } = data;
  return { ...lote, manzana: manzanas, proyecto: proyectos! };
});
