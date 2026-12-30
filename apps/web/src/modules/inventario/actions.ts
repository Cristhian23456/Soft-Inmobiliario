"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { validar, valoresDe, type EstadoFormulario } from "@/lib/formularios";
import { mensajeErrorDb } from "@/lib/errores-db";
import { esquemaProyecto } from "./schemas";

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
