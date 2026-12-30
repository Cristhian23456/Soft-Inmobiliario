"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { validar, valoresDe, type EstadoFormulario } from "@/lib/formularios";
import { mensajeErrorDb } from "@/lib/errores-db";
import { esquemaLote, esquemaManzana, esquemaProyecto } from "./schemas";
import { esEstadoLote } from "./types";
import { MAX_FILAS, type FilaImportar } from "./csv";

// ---------------------------------------------------------------- Proyectos

export async function crearProyecto(
  tenantId: string,
  _previo: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  const v = validar(esquemaProyecto, formData);
  if (!v.ok) return v.estado;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("proyectos")
    .insert({ tenant_id: tenantId, ...v.datos })
    .select("id")
    .single();
  if (error) return { error: mensajeErrorDb(error, "crear el proyecto"), valores: valoresDe(formData) };
  redirect(`/${tenantId}/proyectos/${data.id}`);
}

export async function actualizarProyecto(
  tenantId: string,
  proyectoId: string,
  _previo: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  const v = validar(esquemaProyecto, formData);
  if (!v.ok) return v.estado;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("proyectos")
    .update({
      nombre: v.datos.nombre,
      // undefined no viaja en JSON: se convierte a null para poder vaciar el campo.
      descripcion: v.datos.descripcion ?? null,
      area_total_m2: v.datos.area_total_m2 ?? null,
    })
    .eq("tenant_id", tenantId)
    .eq("id", proyectoId)
    .select("id");
  if (error) return { error: mensajeErrorDb(error, "guardar el proyecto") };
  if (!data?.length) return { error: "No tienes permiso para editar este proyecto." };
  redirect(`/${tenantId}/proyectos/${proyectoId}`);
}

export async function eliminarProyecto(tenantId: string, proyectoId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("proyectos").delete().eq("tenant_id", tenantId).eq("id", proyectoId);
  if (error) throw new Error(mensajeErrorDb(error, "eliminar el proyecto"));
  redirect(`/${tenantId}/proyectos`);
}

export async function refrescar() {
  refresh();
}

// ---------------------------------------------------------------- Manzanas

const MSJ_MANZANA_REPETIDA = "Ya existe una manzana con ese código en este proyecto.";

export async function crearManzana(
  tenantId: string,
  proyectoId: string,
  _previo: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  const v = validar(esquemaManzana, formData);
  if (!v.ok) return v.estado;
  const supabase = await createClient();
  const { error } = await supabase
    .from("manzanas")
    .insert({ tenant_id: tenantId, proyecto_id: proyectoId, codigo: v.datos.codigo });
  if (error) {
    return { error: error.code === "23505" ? MSJ_MANZANA_REPETIDA : mensajeErrorDb(error, "crear la manzana"), valores: valoresDe(formData) };
  }
  refresh();
  return { exito: `Manzana ${v.datos.codigo} creada.` };
}

export async function renombrarManzana(
  tenantId: string,
  manzanaId: string,
  _previo: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  const v = validar(esquemaManzana, formData);
  if (!v.ok) return v.estado;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("manzanas")
    .update({ codigo: v.datos.codigo })
    .eq("tenant_id", tenantId)
    .eq("id", manzanaId)
    .select("id");
  if (error) return { error: error.code === "23505" ? MSJ_MANZANA_REPETIDA : mensajeErrorDb(error) };
  if (!data?.length) return { error: "No tienes permiso para editar esta manzana." };
  refresh();
  return { exito: "Guardado." };
}

export async function eliminarManzana(tenantId: string, manzanaId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("manzanas").delete().eq("tenant_id", tenantId).eq("id", manzanaId);
  if (error) throw new Error(mensajeErrorDb(error, "eliminar la manzana"));
  refresh();
}

// ---------------------------------------------------------------- Lotes

const MSJ_LOTE_REPETIDO = "Ya existe un lote con ese código en esa manzana.";

export async function crearLote(
  tenantId: string,
  proyectoId: string,
  _previo: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  const v = validar(esquemaLote, formData);
  if (!v.ok) return v.estado;
  const supabase = await createClient();
  const { error } = await supabase
    .from("lotes")
    .insert({ tenant_id: tenantId, proyecto_id: proyectoId, ...v.datos });
  if (error) {
    return {
      error: error.code === "23505" ? MSJ_LOTE_REPETIDO : mensajeErrorDb(error, "crear el lote"),
      valores: valoresDe(formData),
    };
  }
  if (formData.get("otro") === "1") {
    return { exito: `Lote ${v.datos.codigo} creado. Puedes cargar el siguiente.`, valores: { manzana_id: v.datos.manzana_id ?? "", precio_m2: String(v.datos.precio_m2) } };
  }
  redirect(`/${tenantId}/proyectos/${proyectoId}`);
}

export async function actualizarLote(
  tenantId: string,
  proyectoId: string,
  loteId: string,
  _previo: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  const v = validar(esquemaLote, formData);
  if (!v.ok) return v.estado;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("lotes")
    .update(v.datos)
    .eq("tenant_id", tenantId)
    .eq("id", loteId)
    .select("id");
  if (error) {
    return {
      error: error.code === "23505" ? MSJ_LOTE_REPETIDO : mensajeErrorDb(error, "guardar el lote"),
      valores: valoresDe(formData),
    };
  }
  if (!data?.length) return { error: "No tienes permiso para editar este lote." };
  redirect(`/${tenantId}/proyectos/${proyectoId}/lotes/${loteId}`);
}

export async function eliminarLote(tenantId: string, proyectoId: string, loteId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("lotes").delete().eq("tenant_id", tenantId).eq("id", loteId);
  if (error) throw new Error(mensajeErrorDb(error, "eliminar el lote"));
  redirect(`/${tenantId}/proyectos/${proyectoId}`);
}

// ---------------------------------------------------------------- Estados

export async function apartarLote(loteId: string, _previo: EstadoFormulario, formData: FormData): Promise<EstadoFormulario> {
  const horas = Number(formData.get("horas") ?? 72);
  const supabase = await createClient();
  const { error } = await supabase.rpc("apartar_lote", { p_lote: loteId, p_horas: horas });
  if (error) return { error: mensajeErrorDb(error, "apartar el lote") };
  refresh();
  return { exito: "Lote apartado." };
}

export async function cambiarEstadoLote(
  loteId: string,
  _previo: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  const estado = String(formData.get("estado") ?? "");
  if (!esEstadoLote(estado)) return { error: "Estado inválido." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("cambiar_estado_lote", { p_lote: loteId, p_estado: estado });
  if (error) return { error: mensajeErrorDb(error, "cambiar el estado") };
  refresh();
  return { exito: "Estado actualizado." };
}

// ---------------------------------------------------------------- Importación

const esquemaFilasImportar = z
  .array(
    z.object({
      fila: z.number().int().positive(),
      codigo: z.string().trim().min(1).max(30),
      manzana: z.string().trim().max(20),
      area_m2: z.number().positive(),
      precio_m2: z.number().min(0),
    }),
  )
  .min(1)
  .max(MAX_FILAS);

/** Se llama desde el importador (no desde un <form>): recibe las filas ya validadas en el navegador. */
export async function importarLotes(
  proyectoId: string,
  filas: FilaImportar[],
): Promise<{ error?: string; importados?: number }> {
  const r = esquemaFilasImportar.safeParse(filas);
  if (!r.success) return { error: "Los datos del archivo no son válidos. Vuelve a cargarlo." };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("importar_lotes", { p_proyecto: proyectoId, p_filas: r.data });
  if (error) return { error: mensajeErrorDb(error, "importar los lotes") };
  refresh();
  return { importados: data };
}
