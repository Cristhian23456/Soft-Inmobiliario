"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { validar, type EstadoFormulario } from "@/lib/formularios";
import { esquemaEmpresa } from "./schemas";

export async function crearEmpresa(
  _previo: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  const v = validar(esquemaEmpresa, formData);
  if (!v.ok) return v.estado;

  const supabase = await createClient();
  const { data: id, error } = await supabase.rpc("crear_tenant", {
    p_nombre: v.datos.nombre,
    p_tipo: v.datos.tipo,
    p_ruc: v.datos.ruc,
  });
  if (error || !id) {
    return { error: `No se pudo crear la empresa: ${error?.message ?? "sin respuesta"}` };
  }
  redirect(`/${id}`);
}
